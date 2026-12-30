import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import tailwind from '@astrojs/tailwind';
import { createReadStream, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const aniimoLocalPreview = {
  name: 'aniimo-local-preview-video',
  configureServer(server) {
    server.middlewares.use((req,res,next)=>{
      const prefix='/__local-aniimo-preview-video/';
      const path=(req.url||'').split('?')[0];
      if(!path.startsWith(prefix))return next();
      const name=path.slice(prefix.length);
      if(!/^aniimo-(review|gameplay|download|free-to-play|updates)-hero\.mp4$/.test(name)){res.statusCode=404;return res.end();}
      const file=fileURLToPath(new URL('./.local-aniimo-preview-video/'+name,import.meta.url));
      let size;try{size=statSync(file).size;}catch{res.statusCode=404;return res.end();}
      res.setHeader('Cache-Control','no-store');res.setHeader('X-Robots-Tag','noindex, nofollow');res.setHeader('Content-Type','video/mp4');res.setHeader('Accept-Ranges','bytes');
      let start=0,end=size-1;
      if(req.headers.range){
        const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
        if(!m||(!m[1]&&!m[2])){res.statusCode=416;res.setHeader('Content-Range','bytes */'+size);return res.end();}
        if(!m[1])start=Math.max(0,size-Number(m[2]));else{start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]));}
        if(start>end||start>=size){res.statusCode=416;res.setHeader('Content-Range','bytes */'+size);return res.end();}
        res.statusCode=206;res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size);
      }
      res.setHeader('Content-Length',end-start+1);
      if(req.method==='HEAD')return res.end();
      createReadStream(file,{start,end}).pipe(res);
    });
  }
};

export default defineConfig({
  output: 'hybrid',
  adapter: cloudflare({
    platformProxy: { enabled: true },
    imageService: 'compile',
  }),
  integrations: [tailwind()],
  devToolbar: { enabled: false },
  trailingSlash: 'ignore',
  site: 'https://riggamer.com',
  compressHTML: true,
  build: {
    inlineStylesheets: 'always',
  },
  vite: {
    plugins: [aniimoLocalPreview],
    build: {
      cssMinify: true,
      minify: 'esbuild',
    },
  },
});
