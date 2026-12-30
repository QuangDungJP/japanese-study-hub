// Moves base64 images out of blog_posts.content_vi and profiles.avatar_url into Storage.
// Dry run by default. `node scripts/migrate-embedded-images.mjs --apply` writes, after saving the original rows to a backup file.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

process.loadEnvFile('.env');
const apply = process.argv.includes('--apply');
const db = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const IMAGE = /data:image\/([a-z+.-]+);base64,([A-Za-z0-9+/=]+)/g;
const check = ({ data, error }) => { if (error) throw error; return data; };

const targets = [
  { table: 'blog_posts', key: 'id', column: 'content_vi', bucket: 'website-assets', folder: () => 'blog' },
  { table: 'profiles', key: 'user_id', column: 'avatar_url', bucket: 'avatars', folder: (row) => row.user_id },
];

for (const t of targets) {
  const rows = check(await db.from(t.table).select(`${t.key}, ${t.column}`).like(t.column, '%data:image/%'));
  const images = rows.flatMap((r) => [...r[t.column].matchAll(IMAGE)]);
  const mb = rows.reduce((n, r) => n + r[t.column].length, 0) / 1048576;
  console.log(`${t.table}: ${rows.length} rows, ${images.length} images, ${mb.toFixed(1)} MB`);
  if (!apply || !rows.length) continue;

  const backup = `backup-${t.table}-${Date.now()}.local`; // *.local is git-ignored
  writeFileSync(backup, JSON.stringify(rows));
  if (JSON.parse(readFileSync(backup, 'utf8')).length !== rows.length) throw new Error('Backup check failed');
  console.log(`  backup: ${backup}`);

  for (const row of rows) {
    let value = row[t.column];
    for (const [src, type, base64] of row[t.column].matchAll(IMAGE)) {
      const bytes = Buffer.from(base64, 'base64');
      const name = createHash('sha256').update(bytes).digest('hex').slice(0, 32);
      const path = `${t.folder(row)}/${name}.${type.replace('svg+xml', 'svg')}`;
      check(await db.storage.from(t.bucket).upload(path, bytes, { contentType: `image/${type}`, cacheControl: '31536000', upsert: true }));
      value = value.split(src).join(db.storage.from(t.bucket).getPublicUrl(path).data.publicUrl);
    }
    // Matching the old value skips a row someone edited meanwhile; it is reported and picked up by the next run.
    const fresh = check(await db.from(t.table).select(t.column).eq(t.key, row[t.key]).single());
    if (fresh[t.column] !== row[t.column]) { console.log(`  skipped ${row[t.key]}: changed meanwhile`); continue; }
    check(await db.from(t.table).update({ [t.column]: value }).eq(t.key, row[t.key]));
  }
  console.log('  done');
}
if (!apply) console.log('Dry run, nothing written. Add --apply to migrate.');
