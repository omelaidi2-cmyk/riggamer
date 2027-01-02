import json,os,urllib.request
url='https://api.cloudflare.com/client/v4/accounts/'+os.environ['CLOUDFLARE_ACCOUNT_ID']+'/d1/database/0c4ec55d-d64f-4496-8e44-ed780130dc9d/query'
def count(sql,params):
 r=urllib.request.Request(url,data=json.dumps({'sql':sql,'params':params}).encode(),headers={'Authorization':'Bearer '+os.environ['CLOUDFLARE_D1_API_TOKEN'],'Content-Type':'application/json'},method='POST')
 with urllib.request.urlopen(r,timeout=30) as res:o=json.load(res)
 assert o.get('success') and o['result'][0]['success']
 return int(o['result'][0]['results'][0]['n'])
known=['raid-shadow-legends-review','raid-shadow-legends-champion-guide','raid-new-champion','aniimo-review','aniimo-gameplay-guide','aniimo-updates']
candidates=['raid-shadow-legends-pc-download','raid-shadow-legends-download','raid-shadow-legends-system-requirements','raid-shadow-legends-pc-guide','raid-shadow-legends-free-to-play','raid-shadow-legends-f2p-guide','raid-shadow-legends-promo-codes','raid-promo-codes','raid-shadow-legends-codes','aniimo-pc-download','aniimo-download-pc','aniimo-download','aniimo-system-requirements','aniimo-pc-requirements','aniimo-free-to-play','is-aniimo-free-to-play','aniimo-f2p-guide','aniimo-pay-to-win','aniimo-beginner-guide','aniimo-review','aniimo-gameplay-guide']
for slug in dict.fromkeys(known+candidates):
 print('CANDIDATE',slug,'count',count('SELECT count(*) AS n FROM articles WHERE slug=?',[slug]))
all_known=list(dict.fromkeys(known+candidates))
q="SELECT count(*) AS n FROM articles WHERE (lower(game) IN ('raid','raid: shadow legends','raid shadow legends','aniimo') OR lower(slug) LIKE 'raid-%' OR lower(slug) LIKE '%aniimo%') AND slug NOT IN ("+','.join('?' for _ in all_known)+")"
print('OTHER MATCHING ROW COUNT',count(q,all_known))
for slug in ['aniimo-pc-download','aniimo-free-to-play']:
 print('DRAFT COUNT',slug,count('SELECT count(*) AS n FROM articles WHERE slug=? AND published=0 AND cat=\'guides\' AND game=\'Aniimo\'',[slug]))
print('PASS: count-only queries; no row content, no backup artifact, no writes')
