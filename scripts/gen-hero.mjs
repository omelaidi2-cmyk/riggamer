import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const prompt = 'Epic WWII battlefield cinematic ultra-wide shot, massive German Tiger tank in foreground center, soldiers running in midground on grass field, multiple WWII fighter planes and bombers flying low across dramatic cloudy orange golden sunset sky, distant warship silhouette on horizon, large black smoke explosion on right side, burning vehicles wreckage, ultra-realistic photorealistic rendering, dramatic warm orange cinematic lighting, dark vignette edges, moody dark atmosphere, no text, no HUD, no UI elements, hyper detailed war scene';

const response = await client.images.generate({
  model: 'chatgpt-image-latest',
  prompt,
  n: 1,
  size: '1536x1024',
});

const b64 = response.data[0].b64_json;
const outPath = path.join(__dirname, '..', 'public', 'media', 'hero-battlefield.png');
fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
console.log('✅ Sauvegardé: public/media/hero-battlefield.png');
