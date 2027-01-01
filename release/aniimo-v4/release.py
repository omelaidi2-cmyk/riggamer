import json,os,sys,hashlib,subprocess,time,re,urllib.request,urllib.error
from pathlib import Path
from html.parser import HTMLParser
HERE=Path(__file__).resolve().parent
BASE="https://riggamer.com"
DB="0c4ec55d-d64f-4496-8e44-ed780130dc9d"
BUCKET="riggamer-media"
PREFIX="published/aniimo/"
def fail(msg): print("FAIL:",msg);sys.exit(1)
def req(url,method="GET",data=None,headers=None,timeout=30):
 h={"User-Agent":"RigGamer Editorial QA","Cache-Control":"no-cache"};h.update(headers or {})
 try:
  with urllib.request.urlopen(urllib.request.Request(url,data=data,headers=h,method=method),timeout=timeout) as r:
   return r.status,r.headers,r.read()
 except urllib.error.HTTPError as e:
  return e.code,e.headers,e.read()
 except Exception:fail("HTTP connection failed")
def cf(sql,params=[]):
 aid=os.environ.get("CLOUDFLARE_ACCOUNT_ID");token=os.environ.get("CLOUDFLARE_D1_API_TOKEN")
 if not aid or not token:fail("Missing configured D1 credentials")
 url=f"https://api.cloudflare.com/client/v4/accounts/{aid}/d1/database/{DB}/query"
 status,_,raw=req(url,"POST",json.dumps({"sql":sql,"params":params}).encode(),{"Authorization":"Bearer "+token,"Content-Type":"application/json"})
 try: obj=json.loads(raw)
 except Exception: fail("D1 response parse failed")
 if status!=200 or not obj.get("success") or not obj.get("result") or not obj["result"][0].get("success"):fail(f"D1 operation failed HTTP {status}")
 return obj["result"][0]
def aws(*args,allow_missing=False):
 endpoint="https://"+os.environ["CLOUDFLARE_ACCOUNT_ID"]+".r2.cloudflarestorage.com"
 cmd=["aws","--no-cli-pager","--endpoint-url",endpoint,"s3api",*args]
 p=subprocess.run(cmd,text=True,capture_output=True)
 if p.returncode:
  if allow_missing and ("404" in p.stderr or "Not Found" in p.stderr):return None
  fail("R2 operation failed: "+args[0])
 return json.loads(p.stdout) if p.stdout.strip() else {}
def exists(slug):return cf("SELECT slug,title,cat,game,published,length(body) as body_len FROM articles WHERE slug = ?",[slug]).get("results",[])
def public_asset(name,info):
 status,headers,data=req(BASE+"/rg-media/aniimo/"+name,headers={"Accept":"*/*"})
 return status==200 and headers.get("Content-Type","").split(";")[0]==info["mime"] and hashlib.sha256(data).hexdigest()==info["sha256"]
def public_article(a):
 status,headers,data=req(BASE+"/"+a["cat"]+"/"+a["slug"]+"/?rg_verify="+str(int(time.time())),headers={"Accept":"text/html"})
 if status!=200:return False
 text=data.decode(errors="replace")
 return a["title"] in text and "Original RigGamer editorial illustration" in text and "/play/aniimo" in text and "data-rg-aniimo-v4" in text and a["body"].split("</p>")[0].split("<p>")[-1][:80] in text
def validate(a,m,stage):
 if a["slug"] != "aniimo-beginner-guide" or a["slug"]!=stage["expected_slug"] or stage["offer_id"]!="20350" or a["game"]!="Aniimo":fail("Aniimo S1 scope mismatch")
 if a["cat"]!=("reviews" if a["slug"].endswith("-review") else "guides"):fail("Category mismatch")
 if len(a["title"])>60 or len(a["excerpt"])>155 or len(a["body"])<10000:fail("Editorial length check")
 if re.search(r'<h1\b',a["body"],re.I):fail("Unexpected body H1")
 if a["slug"].endswith("-review") and len(re.findall(r'href=["\x27]/play/aniimo["\x27]',a["body"]))!=3:fail("Pillar contextual links")
 if a["slug"].endswith("-guide") and len(re.findall(r'href=["\x27]/reviews/aniimo-review/["\x27]',a["body"]))!=3:fail("S1 contextual links")
 if len(m)!=8:fail("Eight scoped media assets expected")
 if a["body"].count("data-rg-aniimo-v4")!=1 or len(re.findall(r"<figure\b",a["body"]))!=5:fail("Media markers")
 if re.findall(r'href="([^"]+)"',a["body"]) != ["/reviews/aniimo-review/"]*3:fail("Unexpected body links")
 for n,info in m.items():
  if not re.fullmatch(r'aniimo-[a-z0-9-]+\.(webp|mp4)',n):fail("Invalid media file")
  b=(HERE/"media"/n).read_bytes()
  if len(b)!=info["size"] or hashlib.sha256(b).hexdigest()!=info["sha256"]:fail("Asset hash mismatch")
  if n.endswith(".mp4") and len(b)>1000000:fail("Video weight")
  if n.endswith(".mp4") and info["mime"]!="video/mp4":fail("Video MIME")
  if n.endswith(".webp") and info["mime"]!="image/webp":fail("Image MIME")
 if a["img"].split("/")[-1] not in m:fail("Missing cover")
 print("Content, contextual links and media hashes verified")
def main():
 a=json.loads((HERE/"article.json").read_text());m=json.loads((HERE/"media-manifest.json").read_text());stage=json.loads((HERE/"stage.json").read_text())
 validate(a,m,stage)
 columns={r["name"] for r in cf("PRAGMA table_info(articles)").get("results",[])}
 expected={"slug","title","excerpt","cat","date","readtime","img","score","game","body","published"}
 if not expected.issubset(columns):fail("Production D1 schema differs")
 prior=exists(a["slug"])
 legacy=cf("SELECT slug,title,cat,game,published,length(body) as body_len,scheduled_at FROM articles WHERE slug=?",["aniimo-gameplay-guide"]).get("results",[])
 if legacy:
  print("Existing Aniimo S1 canonical metadata:",json.dumps(legacy,ensure_ascii=False));fail("Potential existing S1 canonical, no duplicate")
 pillar=exists("aniimo-review")
 if len(pillar)!=1 or pillar[0].get("published")!=1 or (pillar[0].get("body_len") or 0)<10000:fail("Existing Pillar is not a full published article")
 if prior:
  if len(prior)==1 and prior[0]["published"]==1 and prior[0]["title"]==a["title"] and prior[0]["body_len"]==len(a["body"]) and public_article(a):
   print("Already published and publicly verified; no duplicate");return
  fail("Slug exists; do not overwrite")
 aws("list-objects-v2","--bucket",BUCKET,"--prefix",PREFIX,"--max-keys","1")
 print("Production D1 schema and R2 read connectivity verified; target slug absent")
 if stage["mode"]=="preflight":
  print("PASS READ-ONLY preflight, no production writes");return
 if stage["mode"]!="publish":fail("Unknown mode")
 # Exact authorized slot, January 1, 16:00 America/New_York (21:00 GMT).
 if time.time()<1798837200:fail("Too early for authorized S1 publication")
 if stage.get("approved_slot")!="2027-01-01T21:00:00Z":fail("Release slot not explicitly activated")
 # Upload only immutable original, approved images/videos to the private bucket's allowed prefix.
 for name,info in m.items():
  key=PREFIX+name
  head=aws("head-object","--bucket",BUCKET,"--key",key,allow_missing=True)
  if head is None:
   aws("put-object","--bucket",BUCKET,"--key",key,"--body",str(HERE/"media"/name),"--content-type",info["mime"],"--metadata","visibility=published,sha256="+info["sha256"])
   head=aws("head-object","--bucket",BUCKET,"--key",key)
  md=head.get("Metadata",{})
  if head.get("ContentLength")!=info["size"] or md.get("visibility")!="published" or md.get("sha256")!=info["sha256"]:fail("Existing R2 asset conflict, no overwrite")
 # Actual public R2 route checks verify main/prior worker is deployed, before any DB mutation.
 for attempt in range(8):
  if all(public_asset(n,i) for n,i in m.items()):break
  time.sleep(12)
 else:fail("Public R2 route/byte check pending; no article inserted")
 for name,info in m.items():
  if name.endswith(".mp4"):
   status,h,data=req(BASE+"/rg-media/aniimo/"+name,headers={"Range":"bytes=0-99"})
   if status!=206 or len(data)!=100:fail("Public video byte range failed")
 if exists(a["slug"]):fail("Slug appeared; no overwrite")
 cols=["slug","title","excerpt","cat","date","readtime","img","score","game","body"]
 # Actual production schema has no editor column; preserve it.
 values=[a[c] for c in cols]
 sql="INSERT INTO articles ("+",".join(cols)+",published) SELECT "+",".join("?" for _ in cols)+",1 WHERE NOT EXISTS(SELECT 1 FROM articles WHERE slug=?)"
 inserted=cf(sql,values+[a["slug"]])
 if inserted.get("meta",{}).get("changes")!=1:fail("D1 insert not exactly one row")
 row=exists(a["slug"])
 if len(row)!=1 or row[0]["published"]!=1 or row[0]["body_len"]!=len(a["body"]):fail("D1 postcheck failed")
 rowfull=cf("SELECT slug,title,excerpt,cat,date,readtime,img,score,game,body,published FROM articles WHERE slug=?",[a["slug"]]).get("results",[])
 if len(rowfull)!=1 or any(rowfull[0].get(c)!=a[c] for c in cols) or rowfull[0]["published"]!=1:fail("Exact D1 row mismatch; no further write")
 print("D1 target inserted exactly once; checking actual public article")
 for _ in range(12):
  if public_article(a):print("PASS PUBLIC ARTICLE VERIFIED:",a["slug"]);return
  time.sleep(10)
 fail("D1 inserted; public verification pending; do not insert again")
if __name__=="__main__":
 try: main()
 except SystemExit:raise
 except Exception as e:fail("Unexpected scoped release exception "+type(e).__name__)
