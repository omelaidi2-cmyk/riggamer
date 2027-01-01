import type { APIRoute } from 'astro';

export const prerender = false;

// Only the explicitly published RAID Shadow Legends media namespace is served.
// The private R2 bucket is never listed; other objects cannot be accessed.
const TYPES: Record<string, string> = {
  webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg',
  jpeg: 'image/jpeg', mp4: 'video/mp4', webm: 'video/webm'
};
const absent = () => new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });

function interval(header: string | null, size: number): { offset: number; length: number } | null | false {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2]) || !size) return false;
  if (!match[1]) {
    const suffix = Number(match[2]);
    if (!Number.isSafeInteger(suffix) || suffix < 1) return false;
    return { offset: Math.max(0, size - suffix), length: Math.min(size, suffix) };
  }
  const offset = Number(match[1]);
  const last = match[2] ? Number(match[2]) : size - 1;
  if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(last) || offset >= size || last < offset) return false;
  return { offset, length: Math.min(last, size - 1) - offset + 1 };
}

const serve: APIRoute = async ({ params, request, locals }) => {
  const name = params.file ?? '';
  if (!/^[a-z0-9-]+\.(webp|png|jpe?g|mp4|webm)$/.test(name)) return absent();
  const key = 'published/raid-shadow-legends/' + name;
  const bucket = locals.runtime.env.MEDIA;
  if (!bucket) return new Response(null, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  const head = await bucket.head(key);
  if (!head || head.customMetadata?.visibility !== 'published') return absent();
  const type = TYPES[name.split('.').pop()!];
  const headers = new Headers({
    'Content-Type': type,
    'Accept-Ranges': 'bytes',
    'ETag': head.httpEtag,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=3600',
  });
  if (request.method === 'HEAD') {
    headers.set('Content-Length', String(head.size));
    return new Response(null, { status: 200, headers });
  }
  const range = interval(request.headers.get('Range'), head.size);
  if (range === false) {
    headers.set('Content-Range', 'bytes */' + head.size);
    headers.set('Cache-Control', 'no-store');
    return new Response(null, { status: 416, headers });
  }
  // If the object changes between head and get, fail closed and retry later.
  const object = await bucket.get(key, range ? { range } : {});
  if (!object || object.customMetadata?.visibility !== 'published' || object.etag !== head.etag) return absent();
  if (range) {
    headers.set('Content-Range', 'bytes ' + range.offset + '-' + (range.offset + range.length - 1) + '/' + head.size);
    headers.set('Content-Length', String(range.length));
  } else headers.set('Content-Length', String(head.size));
  return new Response(object.body, { status: range ? 206 : 200, headers });
};
export const GET = serve;
export const HEAD = serve;
