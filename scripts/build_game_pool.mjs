// Builds the game pool from IGDB (https://api-docs.igdb.com/), the Twitch-owned games database.
//   Games:      selection by number of ratings, titles, release year, developer, publisher, rating, genres, themes,
//               perspectives, modes, platforms, summary, cover, screenshots and artworks
//   Characters: names, alternative names and portraits
// Responses are cached in .runtime/pool-build/, so the build can be resumed. Writes data/pool.json; run
// `node scripts/split_pool.mjs` afterwards for the browser copy.
//
//   node scripts/build_game_pool.mjs [--limit 1500] [--refresh]
//   Needs IGDB_CLIENT_ID and IGDB_CLIENT_SECRET (a Twitch application). They are never written anywhere.
import {mkdir, readFile, writeFile, rm} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {maskTitle} from '../core.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cacheDir = path.join(root, '.runtime/pool-build');
const arg = (name, fallback) => {
  const i = process.argv.indexOf('--' + name);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const LIMIT = Number(arg('limit', 1500));
const {IGDB_CLIENT_ID: clientId, IGDB_CLIENT_SECRET: clientSecret} = process.env;
if (!clientId || !clientSecret) throw new Error('Set IGDB_CLIENT_ID and IGDB_CLIENT_SECRET.');
if (process.argv.includes('--refresh')) await rm(cacheDir, {recursive: true, force: true});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const image = (id, size) => `https://images.igdb.com/igdb/image/upload/t_${size}/${id}.jpg`;

async function cached(name, load) {
  const file = path.join(cacheDir, name);
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch {}
  const value = await load();
  await mkdir(cacheDir, {recursive: true});
  await writeFile(file, JSON.stringify(value));
  return value;
}

const token = (
  await (
    await fetch('https://id.twitch.tv/oauth2/token', {
      method: 'POST',
      body: new URLSearchParams({client_id: clientId, client_secret: clientSecret, grant_type: 'client_credentials'}),
    })
  ).json()
).access_token;
if (!token) throw new Error('Twitch rejected the IGDB credentials.');

let last = 0;
async function igdb(endpoint, body, tries = 5) {
  for (let attempt = 1; ; attempt++) {
    const wait = 280 - (Date.now() - last); // IGDB allows four requests per second
    if (wait > 0) await sleep(wait);
    last = Date.now();
    const response = await fetch('https://api.igdb.com/v4/' + endpoint, {
      method: 'POST',
      headers: {'Client-ID': clientId, Authorization: 'Bearer ' + token, Accept: 'application/json'},
      body,
    });
    if (response.ok) return response.json();
    if (attempt >= tries || ![429, 500, 502, 503, 504].includes(response.status))
      throw new Error(`${response.status} ${await response.text()} for ${endpoint}`);
    await sleep(1500 * attempt);
  }
}

// ---------- Games ----------
const GAME_FIELDS = [
  'name',
  'slug',
  'url',
  'summary',
  'first_release_date',
  'total_rating',
  'total_rating_count',
  'alternative_names.name',
  'alternative_names.comment',
  'involved_companies.company.name',
  'involved_companies.developer',
  'involved_companies.publisher',
  'genres.name',
  'themes.name',
  'player_perspectives.name',
  'game_modes.name',
  'platforms.platform_family.name',
  'platforms.category',
  'franchises.name',
  'collections.name',
  'cover.image_id',
  'screenshots.image_id',
  'artworks.image_id',
  'artworks.artwork_type',
].join(',');
const games = await cached('games.json', async () => {
  const out = [];
  for (let offset = 0; out.length < LIMIT; offset += 500) {
    const page = await igdb(
      'games',
      `fields ${GAME_FIELDS}; where game_type = (0,4,10) & version_parent = null & cover != null & screenshots != null & first_release_date != null & total_rating_count > 0; sort total_rating_count desc; limit 500; offset ${offset};`,
    );
    out.push(...page);
    console.log(`games: ${out.length}`);
    if (page.length < 500) break;
  }
  return out.slice(0, LIMIT);
});

// ---------- Characters ----------
const characters = await cached('characters.json', async () => {
  const out = [];
  for (let i = 0; i < games.length; i += 10) {
    const ids = games.slice(i, i + 10).map((g) => g.id);
    for (let offset = 0; ; offset += 500) {
      const page = await igdb(
        'characters',
        `fields name,akas,games,mug_shot.image_id; where games = (${ids.join(',')}) & mug_shot != null; limit 500; offset ${offset};`,
      );
      out.push(...page);
      if (page.length < 500) break;
    }
    if (i % 200 === 0) console.log(`characters: ${i}/${games.length} games, ${out.length} characters`);
  }
  return [...new Map(out.map((c) => [c.id, c])).values()];
});

// ---------- Assemble ----------
const GENRE_NAMES = {
  'Role-playing (RPG)': 'RPG',
  'Hack and slash/Beat \'em up': "Hack and slash",
  'Real Time Strategy (RTS)': 'RTS',
  'Turn-based strategy (TBS)': 'Turn-based strategy',
  'Point-and-click': 'Point-and-click',
  "Quiz/Trivia": 'Quiz',
  'Card & Board Game': 'Card & board',
  'Massively Multiplayer Online (MMO)': 'MMO',
  'Battle Royale': 'Battle royale',
};
const PERSPECTIVES = {
  'First person': 'First person',
  'Third person': 'Third person',
  'Bird view / Isometric': 'Isometric',
  'Side view': 'Side view',
  'Text': 'Text',
  'Auditory': 'Auditory',
  'Virtual Reality': 'VR',
};
const THEMES = {'4X (explore, expand, exploit, and exterminate)': '4X'};
const MODES = {
  'Single player': 'Single player',
  Multiplayer: 'Multiplayer',
  'Co-operative': 'Co-op',
  'Split screen': 'Split screen',
  'Massively Multiplayer Online (MMO)': 'MMO',
  'Battle Royale': 'Battle royale',
};
const names = (list, map = {}) => [...new Set((list || []).map((x) => map[x.name] || x.name).filter(Boolean))];
const tercile = (rank, total) => (rank < total / 3 ? 'Easy' : rank < (2 * total) / 3 ? 'Medium' : 'Hard');
const clean = (text) =>
  String(text || '')
    .replace(/\s+/g, ' ')
    .trim();
const company = (g, role) => g.involved_companies?.find((c) => c[role])?.company?.name || '';

// A title can only belong to one game: later (less rated) duplicates are dropped.
const seenTitles = new Set();
const selected = games.filter((g) => {
  const key = g.name.toLocaleLowerCase('en');
  if (seenTitles.has(key) || (g.screenshots || []).length < 3 || !company(g, 'developer')) return false;
  if ((g.themes || []).some((t) => t.name === 'Erotic')) return false;
  seenTitles.add(key);
  return true;
});

// Each character belongs to the most rated game it appears in, so every portrait has a single answer.
const rank = new Map(selected.map((g, i) => [g.id, i]));
const byGame = new Map();
for (const c of characters) {
  const home = (c.games || []).filter((id) => rank.has(id)).sort((a, b) => rank.get(a) - rank.get(b))[0];
  if (home === undefined) continue;
  if (!byGame.has(home)) byGame.set(home, []);
  byGame.get(home).push(c);
}

// Series: games of the same IGDB franchise (every Sonic, every Mario) or, without one, the same collection.
// Any title of the series counts as a correct answer, and Gamedle treats them as the same target.
const seriesKey = (g) => (g.franchises?.[0] ? 'fr-' + g.franchises[0].id : g.collections?.[0] ? 'col-' + g.collections[0].id : null);
const seriesMembers = new Map();
for (const g of selected) {
  const key = seriesKey(g);
  if (key) seriesMembers.set(key, [...(seriesMembers.get(key) || []), g]);
}
const titleOf = new Map(selected.map((g) => [g.id, g.name]));

const anime = selected.map((g, i) => {
  const level = tercile(i, selected.length);
  const title = g.name;
  const aliases = [
    ...new Set([
      title,
      ...(g.alternative_names || [])
        .filter((a) => !/japanese|chinese|korean|russian|cyrillic|kanji|kana/i.test(a.comment || ''))
        .map((a) => a.name),
    ]),
  ];
  const cast = (byGame.get(g.id) || [])
    .filter((c) => c.name && c.mug_shot?.image_id)
    .slice(0, 6)
    .map((c) => ({
      id: 'ic' + c.id,
      name: c.name,
      aliases: [...new Set([c.name, ...(c.akas || [])])],
      image: image(c.mug_shot.image_id, '720p'),
      difficulty: null,
      // Every pool game the character appears in counts for its game answer, and only those.
      works: [...new Set((c.games || []).filter((id) => titleOf.has(id)).map((id) => titleOf.get(id)))],
    }));
  const artworks = (g.artworks || [])
    .filter((a) => [2, 4].includes(a.artwork_type)) // key art without logo, concept art: plain artwork often shows the title
    .map((a) => image(a.image_id, '1080p'))
    .slice(0, 4);
  const platforms = names(
    (g.platforms || []).map((p) => p.platform_family || (p.category === 6 ? {name: 'PC'} : null)).filter(Boolean),
  );
  const entry = {
    id: 'ig-' + g.id,
    igdbId: g.id,
    title,
    aliases,
    year: new Date(g.first_release_date * 1000).getUTCFullYear(),
    studio: company(g, 'developer'),
    source: company(g, 'publisher') || company(g, 'developer'),
    score: Number.isFinite(g.total_rating) ? Math.round(g.total_rating) / 10 : null,
    scoreSource: 'IGDB',
    genres: names(g.genres, GENRE_NAMES).slice(0, 4),
    tags: [...names(g.themes, THEMES), ...names(g.player_perspectives, PERSPECTIVES)].slice(0, 8),
    secondary: [...names(g.game_modes, MODES), ...platforms].slice(0, 10),
    cover: image(g.cover.image_id, 'cover_big'),
    screenshots: g.screenshots.slice(0, 9).map((s) => image(s.image_id, '1080p')),
    difficulty: {screenshot: level, anidle: level},
    synopsis: clean(g.summary),
    characters: cast,
    // Gamedle's last clue: the best-known character, or the masked title when IGDB has no characters.
    popularCharacter: cast[0]?.name || maskTitle(title),
    clueSource: g.url || 'https://www.igdb.com/',
  };
  const members = seriesMembers.get(seriesKey(g)) || [];
  if (members.length > 1) {
    entry.series = seriesKey(g);
    entry.seriesTitles = members.filter((m) => m.id !== g.id).map((m) => m.name);
  }
  if (artworks.length) entry.opening = {images: artworks, difficulty: level};
  entry.ending = {image: image(g.cover.image_id, '720p'), difficulty: level};
  if (cast[0]) {
    entry.character = cast[0].name;
    entry.characterAliases = cast[0].aliases;
    entry.characterImage = cast[0].image;
  }
  return entry;
});

// Character difficulty follows the rank of their game across all characters, so every level has enough faces.
const allCharacters = anime.flatMap((a) => a.characters);
allCharacters.forEach((c, i) => (c.difficulty = tercile(i, allCharacters.length)));

const pool = {
  version: 1,
  key: 'igdb-pool-v1',
  name: 'GameLoop pool',
  demo: false,
  builtAt: new Date().toISOString().slice(0, 10),
  sources: ['https://www.igdb.com/'],
  description: 'Built from IGDB. Images load from IGDB while you play.',
  anime,
};
await writeFile(path.join(root, 'data/pool.json'), JSON.stringify(pool));
const count = (fn) => anime.filter(fn).length;
console.log(
  `pool.json: ${anime.length} games · ${new Set(anime.map((a) => a.series).filter(Boolean)).size} series · ${count((a) => a.characters.length)} with characters (${anime.reduce((s, a) => s + a.characters.length, 0)} total) · ${count((a) => a.opening)} with artwork · ${count((a) => a.genres.length && a.score && a.popularCharacter)} Gamedle-ready`,
);
