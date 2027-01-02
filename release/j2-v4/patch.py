from pathlib import Path
import sys
p=Path(sys.argv[1])
s=p.read_text()
# Current main must include the fix, and preserve all existing motion controller.
assert 'data-video-toggle' in s and 'rg-infinity-motion' in s and 'data-infinity-src' in s
ids=sys.argv[2:] or ['raid-s2','aniimo-s2','raid-s3','aniimo-s3']
raid={
 'raid-s2':("raid-shadow-legends-pc-download","raid-s2-poster.webp","raid-s2-motion.mp4","raid-s2-banner.webp",960,540),
 'raid-s3':("raid-shadow-legends-free-to-play","raid-s3-cover.webp","raid-s3-motion.mp4","raid-s3-banner.webp",1280,720)
}
aniimo={
 'aniimo-s2':("aniimo-pc-download","aniimo-s2-poster.webp","aniimo-s2-motion.mp4","aniimo-s2-banner.webp",1200,675),
 'aniimo-s3':("aniimo-free-to-play","aniimo-s3-poster.webp","aniimo-s3-motion.mp4","aniimo-s3-banner.webp",960,540)
}
def addline(item):
 slug,poster,video,banner,w,h=item
 return f"    '{slug}': {{poster:'{poster}',video:'{video}',banner:'{banner}',width:{w},height:{h},original:true}}"
# One-time generalization, scoped markers and no replacement of controller.
s=s.replace("!(slug === 'aniimo-gameplay-guide' && articleBody?.includes('data-rg-aniimo-v4=\"true\"'))","!articleBody?.includes('data-rg-aniimo-v4=\"true\"')")
if "const aniimoEditorialAsset = gameSlug === 'aniimo' && slug === 'aniimo-gameplay-guide'" in s:
 old="""const aniimoEditorialAsset = gameSlug === 'aniimo' && slug === 'aniimo-gameplay-guide'
  && articleBody?.includes('data-rg-aniimo-v4="true"')
  ? {poster:'aniimo-beginner-poster.webp',video:'aniimo-beginner-motion.mp4',banner:'aniimo-beginner-banner.webp'} : undefined;"""
 new="""const aniimoEditorialAsset = gameSlug === 'aniimo' && articleBody?.includes('data-rg-aniimo-v4="true"')
  ? ({
    'aniimo-gameplay-guide': {poster:'aniimo-beginner-poster.webp',video:'aniimo-beginner-motion.mp4',banner:'aniimo-beginner-banner.webp'}
  } as Record<string,{poster:string;video:string;banner:string;width?:number;height?:number;original?:boolean}>)[slug] : undefined;"""
 assert old in s;s=s.replace(old,new)
s=s.replace("} as Record<string,{poster:string;video:string;banner:string}>)[slug] : undefined;\nconst isRaidCluster","} as Record<string,{poster:string;video:string;banner:string;width?:number;height?:number;original?:boolean}>)[slug] : undefined;\nconst isRaidCluster")
for id in ids:
 item=(raid|aniimo)[id];slug=item[0]
 if f"'{slug}': {{poster:'{item[1]}'" in s:continue
 if id.startswith('raid'):
  anchor="    'raid-shadow-legends-champion-guide': {poster:'raid-shadow-legends-champion-poster.webp',video:'raid-shadow-legends-champion-team-gameplay.mp4',banner:'raid-shadow-legends-ultimate-galek.webp'}"
 else:
  anchor="    'aniimo-gameplay-guide': {poster:'aniimo-beginner-poster.webp',video:'aniimo-beginner-motion.mp4',banner:'aniimo-beginner-banner.webp'}"
 assert anchor in s
 s=s.replace(anchor,anchor+",\n"+addline(item),1)
s=s.replace("const motionProvenance = isRaidCluster ? 'Official RAID promotional gameplay · Plarium' : 'Original RigGamer editorial illustration · Not gameplay';","const motionProvenance = isRaidCluster && !raidAsset?.original ? 'Official RAID promotional gameplay · Plarium' : 'Original RigGamer editorial illustration · Not gameplay';\nconst motionWidth = raidAsset?.width ?? aniimoEditorialAsset?.width ?? (isRaidCluster ? 960 : 1200);\nconst motionHeight = raidAsset?.height ?? aniimoEditorialAsset?.height ?? (isRaidCluster ? 540 : 675);")
s=s.replace("alt:'Official RAID promotional artwork by Plarium'","alt:raidAsset.original ? 'Original RigGamer editorial illustration, not gameplay' : 'Official RAID promotional artwork by Plarium'")
s=s.replace("width:isRaidCluster?960:1200,height:isRaidCluster?540:675","width:motionWidth,height:motionHeight").replace("width={isRaidCluster?960:1200} height={isRaidCluster?540:675}","width={motionWidth} height={motionHeight}")
p.write_text(s)
