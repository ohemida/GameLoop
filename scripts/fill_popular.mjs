// Gamedle's last clue (guess 22) names the game's best-known character. Games with a portrait use their first
// character; the others take a name from Wikidata (the character of that game that appears in the most pool games,
// e.g. Edward Kenway for Assassin's Creed IV) or, failing that, from IGDB. Weapons, places and organisations that
// Wikidata lists as "present in work" are skipped. A game with no known character gets no name rather than its
// masked title. Reads the caches of scripts/build_game_pool.mjs and scripts/fill_characters.mjs.
//   node scripts/fill_popular.mjs   (then node scripts/split_pool.mjs)
import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cache = path.join(root, '.runtime/pool-build');
const read = async (name) => JSON.parse(await readFile(path.join(cache, name), 'utf8'));
const file = path.join(root, 'data/pool.json');
const raw = await readFile(file, 'utf8');
const pool = JSON.parse(raw);
const [games, rows, labels, igdb] = await Promise.all([read('games.json'), read('wd_chars.json'), read('wd_types.json'), read('characters.json')]);
const KEEP = /\b(character|human|humanoid|robot|cyborg|deity|angel|anthropomorphic|alter ego|robot master|dog|cat|animal|creature|monster|alien|god|person|demon|ghost|princess|prince|king|queen|hero|villain|boss|pokémon|mascot|vampire|zombie|dragon|elf|dwarf|knight|soldier|wizard|witch|hedgehog|fox|bird|android|mutant)s?\b/i;
const DROP = /level|location|planet|city|village|country|weapon|mob\b|species|class of|group of|radio|town|castle|mega evolution|item|vehicle|organi[sz]ation|building|place|region|\bworld\b|race|faction|spaceship|starship|team|family|band|company|stage|map|area|dungeon|island|kingdom|realm|object|artifact|card|move|ability/i;
const slugOf = new Map(games.map((g) => [g.id, g.slug]));
const chars = new Map();
for (const r of rows) {
  if (/^Q\d+$/.test(r.name)) continue;
  const c = chars.get(r.char) || {name: r.name, slugs: new Set(), types: new Set(), fandom: false};
  c.slugs.add(r.slug);
  if (r.type) c.types.add(labels[r.type] || r.type);
  if (r.fandom) c.fandom = true;
  chars.set(r.char, c);
}
const bySlug = new Map();
for (const c of chars.values()) {
  const types = [...c.types];
  // A group ("Hostage") or anything also typed as a place or object is not one character.
  if (!types.some((t) => KEEP.test(t)) || types.some((t) => /group of|class of/i.test(t) || (DROP.test(t) && !KEEP.test(t)))) continue;
  for (const s of c.slugs) bySlug.set(s, [...(bySlug.get(s) || []), c]);
}
const poolSlugs = new Set(pool.anime.map((e) => slugOf.get(e.igdbId)));
const reach = (c) => [...c.slugs].filter((s) => poolSlugs.has(s)).length;
const igdbByGame = new Map();
for (const c of igdb) for (const g of c.games || []) igdbByGame.set(g, [...(igdbByGame.get(g) || []), c.name]);
const count = {portrait: 0, wikidata: 0, igdb: 0, none: 0};
for (const e of pool.anime) {
  let name = e.characters?.[0]?.name,
    from = 'portrait';
  if (!name) {
    const wiki = (bySlug.get(slugOf.get(e.igdbId)) || []).sort((a, b) => reach(b) - reach(a) || b.fandom - a.fandom);
    name = wiki[0]?.name;
    from = 'wikidata';
  }
  if (!name) {
    name = (igdbByGame.get(e.igdbId) || [])[0];
    from = 'igdb';
  }
  if (name) e.popularCharacter = name;
  else delete e.popularCharacter;
  count[name ? from : 'none']++;
}
await writeFile(file, JSON.stringify(pool) + (raw.endsWith('\n') ? '\n' : ''));
console.log(count);
