import type { APIRoute } from 'astro';
import clusterArticles from '../../data/cluster-day1.json';

export const prerender = false;

// Only existing, deliberately referenced public hero assets. Static asset
// hosting can return 200 for Range requests; mobile Safari needs real 206.
const allowed = new Set([
  ...clusterArticles.map(article => article.hero.video),
  '/media/aniimo/aniimo-review-hero.mp4',
  '/media/nte-w.mp4',
  '/media/enlisted-review-video/hero-preview-7s.mp4',
  ...['where-winds-meet-review','where-winds-meet-weapons','where-winds-meet-pc-download','where-winds-meet-free-to-play','where-winds-meet-ps5-launch']
    .map(slug => '/media/where-winds-meet-v4/'+slug+'/hero.mp4'),
]);
const serve: APIRoute = async ({params,request,locals}) => {
  const path = '/' + (params.path ?? '');
  if (!allowed.has(path)) return new Response('Not found', {status:404});
  const url = new URL(path, request.url);
  const asset = await locals.runtime.env.ASSETS.fetch(new Request(url, {method:'GET'}));
  if (!asset.ok) return new Response('Not found', {status:404});
  const bytes = await asset.arrayBuffer();
  const size = bytes.byteLength;
  if (!size || size > 8_000_000) return new Response('Video unavailable', {status:503});
  const headers = new Headers({
    'Content-Type':'video/mp4',
    'Accept-Ranges':'bytes',
    'Cache-Control':'public, max-age=86400',
    'X-Content-Type-Options':'nosniff',
  });
  let start=0,end=size-1,status=200;
  const range=request.headers.get('Range');
  if (range) {
    const match=/^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match || (!match[1] && !match[2])) {
      headers.set('Content-Range', 'bytes */'+size);
      return new Response(null,{status:416,headers});
    }
    if (!match[1]) start=Math.max(0,size-Number(match[2]));
    else {
      start=Number(match[1]);
      if (match[2]) end=Math.min(end,Number(match[2]));
    }
    if (!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=size||end<start){
      headers.set('Content-Range','bytes */'+size);
      return new Response(null,{status:416,headers});
    }
    status=206;
    headers.set('Content-Range', 'bytes '+start+'-'+end+'/'+size);
  }
  headers.set('Content-Length',String(end-start+1));
  return new Response(request.method==='HEAD'?null:bytes.slice(start,end+1),{status,headers});
};
export const GET=serve;
export const HEAD=serve;
