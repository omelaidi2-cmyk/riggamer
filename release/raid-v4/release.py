import json,os,sys,hashlib,subprocess,time,re,urllib.request,urllib.error
from pathlib import Path
from html.parser import HTMLParser
HERE=Path(__file__).resolve().parent
BASE="https://riggamer.com"
DB="0c4ec55d-d64f-4496-8e44-ed780130dc9d"
BUCKET="riggamer-media"
PREFIX="published/raid-shadow-legends/"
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

def rows(slug):
 return cf("SELECT * FROM articles WHERE slug = ?",[slug]).get("results",[])
def canonical(row):
 return json.dumps(row,sort_keys=True,separators=(",",":"),ensure_ascii=False).encode()
def digest(row):return hashlib.sha256(canonical(row)).hexdigest()
def public_asset(name,info):
 status,h,data=req(BASE+"/rg-media/raid-shadow-legends/"+name)
 return status==200 and h.get("Content-Type","").split(";")[0]==info["mime"] and hashlib.sha256(data).hexdigest()==info["sha256"]
def public_article(a):
 # Independent public article verification (cache bust does not follow any CTA).
 status,h,data=req(BASE+"/"+a["cat"]+"/"+a["slug"]+"/?rg_verify="+str(int(time.time())))
 if status!=200:return False
 t=data.decode(errors="replace")
 return a["title"] in t and "Official RAID promotional gameplay" in t and "/play/raid-shadow-legends" in t and "data-rg-raid-v4" in t and a["body"].split("</p>")[0].split("<p>")[-1][:80] in t
def validate(a,m,stage):
 if a["slug"] not in ("raid-shadow-legends-review","raid-shadow-legends-champion-guide") or a["slug"]!=stage["expected_slug"] or stage["offer_id"]!="20330":fail("Scoped RAID article only")
 if a["game"]!="RAID: Shadow Legends" or a["cat"]!=("reviews" if a["slug"].endswith("-review") else "guides"):fail("Category/game")
 if len(a["title"])>60 or len(a["excerpt"])>155 or len(a["body"])<10000 or re.search(r"<h1\b",a["body"],re.I):fail("Editorial gate")
 if a["body"].count("data-rg-raid-v4")!=1 or len(re.findall(r"<figure\b",a["body"]))!=5:fail("Media markers")
 href="/play/raid-shadow-legends" if a["cat"]=="reviews" else "/reviews/raid-shadow-legends-review/"
 if a["body"].count('href="'+href+'"')!=3:fail("Contextual links")
 if len(m)!=7:fail("Seven scoped media files")
 for n,info in m.items():
  if not re.fullmatch(r"raid-shadow-legends-[a-z0-9-]+\.(webp|mp4)",n):fail("Invalid asset name")
  b=(HERE/"media"/n).read_bytes()
  if len(b)!=info["size"] or hashlib.sha256(b).hexdigest()!=info["sha256"]:fail("Hash mismatch")
  if n.endswith(".mp4") and (len(b)>1000000 or info["mime"]!="video/mp4"):fail("Video")
  if n.endswith(".webp") and info["mime"]!="image/webp":fail("Image")
 if a["img"].split("/")[-1] not in m:fail("Cover missing")
 print("Content, 3 contextual links, 5 figures and 7 media hashes verified")
def main():
 a=json.loads((HERE/"article.json").read_text());m=json.loads((HERE/"media-manifest.json").read_text());stage=json.loads((HERE/"stage.json").read_text())
 validate(a,m,stage)
 columns={r["name"] for r in cf("PRAGMA table_info(articles)").get("results",[])}
 expected={"id","slug","title","excerpt","cat","date","readtime","img","score","game","body","published","created_at","scheduled_at"}
 if not expected.issubset(columns):fail("D1 schema")
 prior=rows(a["slug"])
 if len(prior)!=1 or prior[0]["published"]!=1 or prior[0]["cat"]!=a["cat"]:fail("Expected exactly one published legacy article")
 row=prior[0]
 if row.get("body")==a["body"] and row.get("title")==a["title"]:
  if public_article(a):print("Already updated and publicly verified; no duplicate");return
  fail("Updated row exists but public check pending")
 if len(row.get("body") or "")>=10000:fail("Prior body not summary-only; no overwrite")
 aws("list-objects-v2","--bucket",BUCKET,"--prefix",PREFIX,"--max-keys","1")
 if stage["mode"]=="preflight":
  # Preserve exact prior row in encrypted artifact (certificate only in repo).
  p=subprocess.run(["openssl","cms","-encrypt","-binary","-aes256","-outform","DER","-out",str(HERE/"backup.enc"),str(HERE/"backup-recipient.pem")],input=canonical(row),capture_output=True)
  if p.returncode:fail("Backup encryption")
  print("PASS READ ONLY: scoped existing legacy row encrypted. No production writes.")
  print("Prior digest:",digest(row),"body length:",len(row.get("body") or ""))
  return
 if stage["mode"]!="publish" or stage.get("prior_sha256")!=digest(row) or not stage.get("backup_verified"):fail("Backup/row mismatch; no production mutation")
 if a["cat"]=="guides":
  pillar=rows("raid-shadow-legends-review")
  if len(pillar)!=1 or pillar[0].get("published")!=1 or "data-rg-raid-v4" not in (pillar[0].get("body") or ""):fail("Revised Pillar absent")
 for name,info in m.items():
  key=PREFIX+name
  head=aws("head-object","--bucket",BUCKET,"--key",key,allow_missing=True)
  if head is None:
   aws("put-object","--bucket",BUCKET,"--key",key,"--body",str(HERE/"media"/name),"--content-type",info["mime"],"--metadata","visibility=published,sha256="+info["sha256"])
   head=aws("head-object","--bucket",BUCKET,"--key",key)
  md=head.get("Metadata",{})
  if head.get("ContentLength")!=info["size"] or md.get("visibility")!="published" or md.get("sha256")!=info["sha256"]:fail("Asset conflict, no overwrite")
 for _ in range(10):
  if all(public_asset(n,i) for n,i in m.items()):break
  time.sleep(12)
 else:fail("Public R2 route not verified; no D1 update")
 for name in m:
  if name.endswith(".mp4"):
   status,h,data=req(BASE+"/rg-media/raid-shadow-legends/"+name,headers={"Range":"bytes=0-99"})
   if status!=206 or len(data)!=100:fail("Video range")
 # Guard every prior field. Preserve id/slug/category/created_at/scheduled_at/published.
 if rows(a["slug"])!=[row]:fail("Concurrent row modification")
 update_fields=["title","excerpt","date","readtime","img","score","game","body"]
 guard=sorted(row)
 if not set(guard).issubset(columns):fail("Unexpected guard")
 sql="UPDATE articles SET "+",".join(x+"=?" for x in update_fields)+" WHERE "+" AND ".join(x+" IS ?" for x in guard)
 result=cf(sql,[a[x] for x in update_fields]+[row[x] for x in guard])
 if result.get("meta",{}).get("changes")!=1:fail("Expected one scoped update")
 after=rows(a["slug"])
 if len(after)!=1 or after[0]["id"]!=row["id"] or any(after[0].get(x)!=a[x] for x in update_fields):fail("Post-update row check")
 print("Exact existing row updated once; canonical URL preserved")
 for _ in range(12):
  if public_article(a):print("PASS PUBLIC ARTICLE VERIFIED:",a["slug"]);return
  time.sleep(10)
 fail("D1 updated; public verification pending; do not duplicate")
if __name__=="__main__":
 try:main()
 except SystemExit:raise
 except Exception as e:fail("Unexpected RAID release exception "+type(e).__name__)
