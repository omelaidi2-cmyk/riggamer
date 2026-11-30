import Database from 'better-sqlite3';
import { resolve } from 'path';

// Find the right SQLite file
const dbFiles = [
  '.wrangler/state/v3/d1/miniflare-D1DatabaseObject/427d86cc9292a1f33075c350fb1d9182cf17e331a21f40b718e1ff0850661220.sqlite',
  '.wrangler/state/v3/d1/miniflare-D1DatabaseObject/44defe7eb062782de06ed65b6b6b36800af7a0cb9d5dd0fc281aeacc2e50eec3.sqlite',
];

for (const dbPath of dbFiles) {
  let db;
  try {
    db = new Database(resolve(dbPath));
    const articles = db.prepare("SELECT slug, body FROM articles WHERE body LIKE '%class=\"disclosure\"%'").all();
    if (articles.length === 0) { db.close(); continue; }
    
    const update = db.prepare('UPDATE articles SET body = ? WHERE slug = ?');
    for (const { slug, body } of articles) {
      const cleaned = body.replace(/<p[^>]*class="disclosure"[^>]*>[\s\S]*?<\/p>/gi, '');
      update.run(cleaned, slug);
      console.log(`DONE local: ${slug}`);
    }
    db.close();
    break;
  } catch (e) {
    if (db) db.close();
    continue;
  }
}
console.log('Local DB done.');
