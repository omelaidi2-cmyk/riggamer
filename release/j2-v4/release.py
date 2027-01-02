import json,os,sys,hashlib,subprocess,time,re,urllib.request,urllib.error,tempfile,html
from pathlib import Path
from datetime import datetime,timezone
HERE=Path(__file__).resolve().parent
BASE="https://riggamer.com"
DB="0c4ec55d-d64f-4496-8e44-ed780130dc9d"
BUCKET="riggamer-media"
SPECS={
"raid-s2":("raid-shadow-legends-pc-download","RAID: Shadow Legends","raid-shadow-legends","20330","2027-01-02T13:00:00Z",False),
"aniimo-s2":("aniimo-pc-download","Aniimo","aniimo","20350","2027-01-02T14:00:00Z",True),
"raid-s3":("raid-shadow-legends-free-to-play","RAID: Shadow Legends","raid-shadow-legends","20330","2027-01-02T19:00:00Z",False),
"aniimo-s3":("aniimo-free-to-play","Aniimo","aniimo","20350","2027-01-02T21:00:00Z",True)}
KNOWN=['raid-shadow-legends-review','raid-shadow-legends-champion-guide','raid-new-champion','aniimo-review','aniimo-gameplay-guide','aniimo-updates']+[v[0] for v in SPECS.values()]
def fail(msg):print("FAIL:",msg);sys.exit(1)
def req(url,method="GET",data=None,headers=None,timeout=30):
 h={"User-Agent":"RigGamer Editorial QA","Cache-Control":"no-cache"};h.update(headers or {})
 try:
  with urllib.request.urlopen(urllib.request.Request(url,data=data,headers=h,method=method),timeout=timeout) as r:return r.status,r.headers,r.read()
 except urllib.error.HTTPError as e:return e.code,e.headers,e.read()
 except Exception:fail("HTTP connection failed")
def cf(sql,params=[]):
 aid=os.environ.get("CLOUDFLARE_ACCOUNT_ID");token=os.environ.get("CLOUDFLARE_D1_API_TOKEN")
 if not aid or not token:fail("Missing configured D1 credentials")
 url=f"https://api.cloudflare.com/client/v4/accounts/{aid}/d1/database/{DB}/query"
 status,_,raw=req(url,"POST",json.dumps({"sql":sql,"params":params}).encode(),{"Authorization":"Bearer "+token,"Content-Type":"application/json"})
 try:o=json.loads(raw)
 except Exception:fail("D1 response parse failed")
 if status!=200 or not o.get("success") or not o.get("result") or not o["result"][0].get("success"):fail(f"D1 operation failed HTTP {status}")
 return o["result"][0]
def aws(*args,allow_missing=False):
 endpoint="https://"+os.environ["CLOUDFLARE_ACCOUNT_ID"]+".r2.cloudflarestorage.com"
 p=subprocess.run(["aws","--no-cli-pager","--endpoint-url",endpoint,"s3api",*args],text=True,capture_output=True)
 if p.returncode:
  if allow_missing and ("404" in p.stderr or "Not Found" in p.stderr):return None
  fail("R2 operation failed: "+args[0])
 return json.loads(p.stdout) if p.stdout.strip() else {}
def rows(slug):return cf("SELECT * FROM articles WHERE slug=?",[slug]).get("results",[])
def canonical(row):return json.dumps(row,sort_keys=True,separators=(",",":"),ensure_ascii=False).encode()
def digest(row):return hashlib.sha256(canonical(row)).hexdigest()
def check_related():
 q="SELECT COUNT(*) AS n FROM articles WHERE (lower(game) IN ('raid','raid: shadow legends','raid shadow legends','aniimo') OR lower(slug) LIKE 'raid-%' OR lower(slug) LIKE '%aniimo%') AND slug NOT IN ("+','.join('?' for _ in KNOWN)+")"
 if cf(q,KNOWN)["results"][0]["n"]!=0:fail("Unexpected additional game rows; resolve canonical before writing")
def load(id):
 if id not in SPECS:fail("Unknown article")
 slug,game,ns,offer,slot,existing=SPECS[id];d=HERE/id
 a=json.loads((d/"article.json").read_text());m=json.loads((d/"media-manifest.json").read_text())
 if a.get("slug")!=slug or a.get("game")!=game or a.get("cat")!="guides" or a.get("date")!="2027-01-02":fail("Article scope")
 if set(a)!=set("slug title excerpt cat date readtime img score game body".split()):fail("Unexpected release fields")
 if not isinstance(a["readtime"],int) or a["readtime"]<1:fail("Readtime type")
 if len(a["title"])>60 or len(a["excerpt"])>155 or len(a["body"])<10000 or re.search(r"<h1\b",a["body"],re.I):fail("Editorial gate")
 marker="data-rg-"+("raid" if ns=="raid-shadow-legends" else "aniimo")+"-v4"
 if a["body"].count(marker)!=1 or len(re.findall(r"<figure\b",a["body"]))!=5:fail("Media markers")
 href="/reviews/"+ns+"-review/"
 if re.findall(r'href="([^"]+)"',a["body"])!=[href]*3:fail("Contextual links")
 if len(m)!=8 or a["img"].split("/")[-1] not in m:fail("Asset count or cover")
 for n,info in m.items():
  if not re.fullmatch(re.escape(id)+r"-[a-z0-9-]+\.(webp|mp4)",n):fail("Asset name scope")
  b=(d/"media"/n).read_bytes()
  if len(b)!=info["size"] or hashlib.sha256(b).hexdigest()!=info["sha256"]:fail("Asset hash mismatch")
  if n.endswith(".mp4") and (len(b)>1000000 or info["mime"]!="video/mp4"):fail("Video size/MIME")
  if n.endswith(".webp") and info["mime"]!="image/webp":fail("Image MIME")
 if len([n for n in m if n.endswith(".mp4")])!=1:fail("Video count")
 return a,m
def public_asset(ns,n,info):
 status,h,data=req(BASE+"/rg-media/"+ns+"/"+n)
 return status==200 and h.get("Content-Type","").split(";")[0]==info["mime"] and hashlib.sha256(data).hexdigest()==info["sha256"]
def public_article(a,ns):
 status,h,data=req(BASE+"/guides/"+a["slug"]+"/?rg_verify="+str(int(time.time())))
 if status!=200:return False
 t=html.unescape(data.decode(errors="replace"))
 return a["title"] in t and "Original RigGamer editorial illustration" in t and "/play/"+ns in t and a["body"].split("</p>")[0].split("<p>")[-1][:75] in t
def save_in_account_backup(id,row):
 # Data stays solely in the same owner's Cloudflare account: never output row contents,
 # upload GitHub artifact, or put it below public published/ paths.
 raw=canonical(row);sha=hashlib.sha256(raw).hexdigest()
 key="private/editorial-backups/2027-01-02/"+id+"-"+sha+".json"
 assert not key.startswith("published/")
 with tempfile.TemporaryDirectory() as td:
  src=Path(td)/"prior.json";src.write_bytes(raw);src.chmod(0o600)
  head=aws("head-object","--bucket",BUCKET,"--key",key,allow_missing=True)
  if head is None:
   aws("put-object","--bucket",BUCKET,"--key",key,"--body",str(src),"--content-type","application/json","--metadata","visibility=private,sha256="+sha)
   head=aws("head-object","--bucket",BUCKET,"--key",key)
  md=head.get("Metadata",{})
  if head.get("ContentLength")!=len(raw) or md.get("visibility")!="private" or md.get("sha256")!=sha:fail("Private backup metadata mismatch")
  saved=Path(td)/"verified.json"
  aws("get-object","--bucket",BUCKET,"--key",key,str(saved))
  if saved.read_bytes()!=raw:fail("Private backup readback mismatch")
 print("Private in-account backup exact readback verified:",id,sha)
def inspect(id,a):
 slug,game,ns,offer,slot,existing=SPECS[id]
 prior=rows(slug)
 if len(prior)==1 and prior[0].get("published")==1 and prior[0].get("body")==a["body"] and prior[0].get("title")==a["title"]:
  return "already-live",prior[0]
 if existing:
  if len(prior)!=1 or prior[0].get("published")!=0 or prior[0].get("game")!=game or prior[0].get("cat")!="guides":fail("Expected exact unpublished canonical draft")
  return digest(prior[0]),prior[0]
 if prior:fail("New route already exists; no duplicate")
 return "absent",None
def main():
 stage=json.loads((HERE/"stage.json").read_text());mode=stage.get("mode")
 columns={r["name"] for r in cf("PRAGMA table_info(articles)").get("results",[])}
 expected=set("id slug title excerpt cat date readtime img score game body published created_at scheduled_at".split())
 if columns!=expected:fail("Schema changed")
 check_related()
 if mode=="preflight":
  for id in SPECS:
   a,m=load(id);prior,row=inspect(id,a)
   print("PASS READ ONLY:",id,"prior",prior,"assets",len(m))
  return
 if mode!="publish" or stage.get("approved_slot") is None:fail("Invalid stage")
 id=stage.get("article");a,m=load(id);slug,game,ns,offer,slot,existing=SPECS[id]
 if stage.get("expected_slug")!=slug or stage.get("offer_id")!=offer or stage["approved_slot"]!=slot:fail("Incorrect slot or scope")
 if datetime.now(timezone.utc)<datetime.fromisoformat(slot.replace("Z","+00:00")):fail("Earlier than authorized slot")
 prior,row=inspect(id,a)
 if prior=="already-live":
  if public_article(a,ns):print("ALREADY PUBLIC; no duplicate mutation");return
  fail("Already updated, public check pending")
 if stage.get("prior_sha256")!=prior or stage.get("qa_verified") is not True:fail("Preflight or QA proof mismatch")
 pillar=rows(ns+"-review")
 if len(pillar)!=1 or pillar[0].get("published")!=1 or len(pillar[0].get("body") or "")<10000:fail("Full same-game Pillar absent")
 if existing:save_in_account_backup(id,row)
 prefix="published/"+ns+"/"
 for n,info in m.items():
  key=prefix+n;head=aws("head-object","--bucket",BUCKET,"--key",key,allow_missing=True)
  if head is None:
   aws("put-object","--bucket",BUCKET,"--key",key,"--body",str(HERE/id/"media"/n),"--content-type",info["mime"],"--metadata","visibility=published,sha256="+info["sha256"])
   head=aws("head-object","--bucket",BUCKET,"--key",key)
  md=head.get("Metadata",{})
  if head.get("ContentLength")!=info["size"] or md.get("visibility")!="published" or md.get("sha256")!=info["sha256"]:fail("Asset conflict; no overwrite")
 for _ in range(10):
  if all(public_asset(ns,n,i) for n,i in m.items()):break
  time.sleep(12)
 else:fail("Public R2 route not verified; no D1 mutation")
 for n in m:
  if n.endswith(".mp4"):
   status,h,data=req(BASE+"/rg-media/"+ns+"/"+n,headers={"Range":"bytes=0-99"})
   if status!=206 or len(data)!=100:fail("Video range")
 check_related()
 if inspect(id,a)[0]!=prior:fail("Concurrent row change")
 a["published"]=1;a["scheduled_at"]=slot.replace("T"," ").replace("Z","")
 if existing:
  fields="title excerpt date readtime img score game body published scheduled_at".split();guard=sorted(row)
  q="UPDATE articles SET "+",".join(x+"=?" for x in fields)+" WHERE "+" AND ".join(x+" IS ?" for x in guard)
  result=cf(q,[a[x] for x in fields]+[row[x] for x in guard])
 else:
  fields="slug title excerpt cat date readtime img score game body published scheduled_at".split()
  q="INSERT INTO articles ("+",".join(fields)+") SELECT "+",".join("?" for _ in fields)+" WHERE NOT EXISTS (SELECT 1 FROM articles WHERE slug=?)"
  result=cf(q,[a[x] for x in fields]+[slug])
 if result.get("meta",{}).get("changes")!=1:fail("Expected exactly one bounded mutation")
 after=rows(slug)
 if len(after)!=1 or after[0]["published"]!=1 or any(after[0].get(x)!=a[x] for x in fields) or existing and after[0]["id"]!=row["id"]:fail("Post-write row check")
 print("Exact canonical article updated/inserted once:",slug)
 for _ in range(12):
  if public_article(a,ns):print("PASS PUBLIC ARTICLE VERIFIED:",slug);return
  time.sleep(10)
 fail("D1 written; public check pending, do not duplicate")
if __name__=="__main__":
 try:main()
 except SystemExit:raise
 except Exception as e:fail("Unexpected release exception "+type(e).__name__)
