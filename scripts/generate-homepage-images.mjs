import OpenAI from 'openai';
import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'media');

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const IMAGES = [
  {
    filename: 'hero-homepage.png',
    prompt: 'Epic PC gaming hero banner, dark cinematic battlefield with tanks and fighter jets, military simulation game, dramatic orange sunset lighting, ultra-wide 16:9, photorealistic, dark moody atmosphere, orange accent glow on horizon, no text, no UI elements',
  },
  {
    filename: 'nte-homepage-thumb.png',
    prompt: 'Urban open world action RPG, stylish character in futuristic city at night, neon lights reflecting on wet streets, anime style, cinematic composition, orange and blue tones, no text, no UI',
  },
  {
    filename: 'arknights-homepage-thumb.png',
    prompt: 'Sci-fi strategy RPG industrial base on alien planet, large mechanical towers and factories, orange sky, anime art style, cinematic wide shot, no text, no UI',
  },
  {
    filename: 'wuthering-waves-homepage-thumb.png',
    prompt: 'Post-apocalyptic open world RPG, ruined ancient civilization with overgrown nature, anime art style, dramatic golden hour lighting, action hero silhouette, wide shot, no text, no UI',
  },
];

async function downloadImage(url, filepath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filepath);
    https.get(url, (res) => {
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', (err) => {
      fs.unlink(filepath, () => {});
      reject(err);
    });
  });
}

async function main() {
  console.log('🎮 RIGGAMER — Génération images homepage (DALL-E 3)\n');

  for (const item of IMAGES) {
    console.log(`⏳ ${item.filename}...`);
    try {
      const response = await client.images.generate({
        model: 'chatgpt-image-latest',
        prompt: item.prompt,
        n: 1,
        size: '1536x1024',
      });

      const b64 = response.data[0].b64_json;
      const filepath = path.join(OUTPUT_DIR, item.filename);
      fs.writeFileSync(filepath, Buffer.from(b64, 'base64'));
      console.log(`✅ Sauvegardé: public/media/${item.filename}\n`);
      await new Promise(r => setTimeout(r, 1500));
    } catch (err) {
      console.error(`❌ Erreur ${item.filename}: ${err.message}\n`);
    }
  }

  console.log('✅ Terminé — images dans public/media/');
}

main();
