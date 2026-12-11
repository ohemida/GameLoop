// Adds `platforms` (PlayStation, Xbox, Nintendo, PC, Mobile, Sega …) to every pool game for Gamedle's Platforms
// column, and `franchise` (the series' name, e.g. Grand Theft Auto) for the franchise progress on the account page,
// from the IGDB build cache (.runtime/pool-build/games.json).
//   node scripts/fill_platforms.mjs   (then node scripts/split_pool.mjs)
import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, 'data/pool.json');
const raw = await readFile(file, 'utf8');
const pool = JSON.parse(raw);
const games = JSON.parse(await readFile(path.join(root, '.runtime/pool-build/games.json'), 'utf8'));
const byId = new Map(games.map((g) => [g.id, g]));
// IGDB platform ids without a platform family: PC (Windows, DOS, Mac, Linux) and phones.
const PC = new Set([6, 13, 14, 3]),
  MOBILE = new Set([34, 39, 55, 73, 74]);
const ORDER = ['PC', 'PlayStation', 'Xbox', 'Nintendo', 'Sega', 'Mobile'];
let missing = 0;
for (const e of pool.anime) {
  const g = byId.get(e.igdbId);
  const set = new Set();
  for (const p of g?.platforms || []) {
    const name = p.platform_family?.name || (PC.has(p.id) ? 'PC' : MOBILE.has(p.id) ? 'Mobile' : null);
    if (name && name !== 'Linux') set.add(name);
  }
  e.platforms = [...set].sort((a, b) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99) || a.localeCompare(b));
  if (!e.platforms.length) missing++;
  const franchise = e.series ? g?.franchises?.[0]?.name || g?.collections?.[0]?.name : null;
  if (franchise) e.franchise = franchise;
  else delete e.franchise;
}
await writeFile(file, JSON.stringify(pool) + (raw.endsWith('\n') ? '\n' : ''));
const count = {};
for (const e of pool.anime) for (const p of e.platforms) count[p] = (count[p] || 0) + 1;
console.log(count, 'without platform:', missing);
