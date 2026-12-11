// Character portraits for GameLoop from Wikidata + Fandom, replacing IGDB's sparse character data.
//   Wikidata — characters of each pool game (P674 on the game, P1441 on the character, matched by IGDB slug P5794)
//              and their Fandom article (P6262)
//   Fandom   — the page image of that article
// Each character gets a home game: the one of its own wiki's series (never a crossover such as Smash Bros.), then
// the first release (Cloud Strife: Final Fantasy VII). Every other pool game it appears in is in `works` and earns
// half points. Up to four characters per game (rejected pictures leave a gap rather than letting an unchecked
// one in); games without one keep IGDB's (see the fallback below). Pictures listed in
// scripts/character-rejects.json (no character visible, text, places…) are never used.
// Responses are cached in .runtime/pool-build/ (wd_chars.json, wd_types.json, fandom_cache.json).
//   node scripts/fill_characters.mjs   (then node scripts/split_pool.mjs)
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cache = path.join(root, '.runtime/pool-build');
const UA = 'GameLoop-pool-builder/1.0 (non-commercial quiz)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readJSON = async (file, fallback) => JSON.parse(await readFile(file, 'utf8').catch(() => JSON.stringify(fallback)));
await mkdir(cache, {recursive: true});
const poolFile = path.join(root, 'data/pool.json');
const raw = await readFile(poolFile, 'utf8');
const pool = JSON.parse(raw);
const games = await readJSON(path.join(cache, 'games.json'), []);
if (!games.length) throw new Error('Run scripts/build_game_pool.mjs first (needs .runtime/pool-build/games.json).');
const slugToId = new Map(games.map((g) => [g.slug, g.id]));
const entryById = new Map(pool.anime.map((e) => [e.igdbId, e]));
const rank = new Map(pool.anime.map((e, i) => [e.id, i]));

// ---------- Wikidata ----------
async function sparql(q) {
  for (let t = 1; t < 6; t++) {
    try {
      const r = await fetch('https://query.wikidata.org/sparql', {
        method: 'POST',
        headers: {'User-Agent': UA, Accept: 'application/sparql-results+json', 'Content-Type': 'application/x-www-form-urlencoded'},
        body: 'query=' + encodeURIComponent(q),
      });
      if (r.ok) return (await r.json()).results.bindings;
    } catch {}
    await sleep(5000 * t);
  }
  throw new Error('Wikidata query service is not answering.');
}
let rows = await readJSON(path.join(cache, 'wd_chars.json'), null);
if (!rows) {
  rows = [];
  const slugs = games.filter((g) => entryById.has(g.id)).map((g) => g.slug);
  for (let i = 0; i < slugs.length; i += 60) {
    const b = await sparql(`SELECT ?slug ?type ?game ?char ?charLabel ?fandom WHERE {
      VALUES ?slug { ${slugs.slice(i, i + 60).map((s) => JSON.stringify(s)).join(' ')} } ?game wdt:P5794 ?slug.
      { ?game wdt:P674 ?char } UNION { ?char wdt:P1441 ?game }
      OPTIONAL { ?char wdt:P31 ?type } OPTIONAL { ?char wdt:P6262 ?fandom }
      SERVICE wikibase:label { bd:serviceParam wikibase:language "en". } }`);
    rows.push(...b.map((x) => ({slug: x.slug.value, char: x.char.value.split('/').pop(), name: x.charLabel.value, fandom: x.fandom?.value || null, type: x.type?.value.split('/').pop() || null})));
    console.log(`wikidata: ${i}/${slugs.length}`);
  }
  await writeFile(path.join(cache, 'wd_chars.json'), JSON.stringify(rows));
}
const labels = await readJSON(path.join(cache, 'wd_types.json'), {});
const typeIds = [...new Set(rows.map((r) => r.type).filter((id) => id && !(id in labels)))];
for (let i = 0; i < typeIds.length; i += 50) {
  const ids = typeIds.slice(i, i + 50);
  for (let t = 1; t < 6; t++) {
    try {
      const d = await (await fetch(`https://www.wikidata.org/w/api.php?action=wbgetentities&props=labels&languages=en&format=json&ids=${ids.join('|')}`, {headers: {'User-Agent': UA}})).json();
      for (const id of ids) labels[id] = d.entities?.[id]?.labels?.en?.value || '';
      break;
    } catch {
      await sleep(4000 * t);
    }
  }
  await sleep(700);
}
await writeFile(path.join(cache, 'wd_types.json'), JSON.stringify(labels));
const KEEP = /character|human|humanoid|robot|cyborg|deity|angel|anthropomorphic|alter ego|robot master|dog|cat|animal|creature|monster|alien|god|person|demon|ghost|princess|prince|king|queen|hero|villain|boss|pokémon|mascot|vampire|zombie|dragon|elf|dwarf|knight|soldier|wizard|witch|hedgehog|fox|bird|android|mutant/i;
const DROP = /level|location|planet|city|village|country|weapon|mob\b|species|class of|group of|radio|town|castle|mega evolution|item|vehicle|organi[sz]ation|building|place|region|\bworld\b|race|faction|spaceship|starship|team|family|band|company|stage|map|area|dungeon|island|kingdom|realm|object|artifact|card|move|ability/i;
const chars = new Map();
for (const r of rows) {
  if (!r.fandom) continue;
  const c = chars.get(r.char) || {qid: r.char, name: r.name, slugs: new Set(), fandom: new Set(), types: new Set()};
  c.slugs.add(r.slug);
  c.fandom.add(r.fandom);
  if (r.type) c.types.add(labels[r.type] || r.type);
  chars.set(r.char, c);
}
const candidates = [...chars.values()].filter(
  (c) => !/^Q\d+$/.test(c.name) && [...c.types].some((t) => KEEP.test(t)) && ![...c.types].some((t) => DROP.test(t) && !KEEP.test(t)),
);

// ---------- Fandom page images ----------
const images = await readJSON(path.join(cache, 'fandom_cache.json'), {});
const split = (f) => [f.slice(0, f.indexOf(':')), f.slice(f.indexOf(':') + 1).replace(/_/g, ' ')];
const byWiki = new Map();
for (const c of candidates)
  for (const f of c.fandom) {
    const [wiki, title] = split(f);
    if (!wiki || wiki.includes('.') || wiki + ':' + title in images) continue;
    byWiki.set(wiki, [...(byWiki.get(wiki) || []), title]);
  }
const wikis = [...byWiki.keys()];
await Promise.all(
  Array.from({length: 6}, async () => {
    while (wikis.length) {
      const wiki = wikis.shift();
      const titles = [...new Set(byWiki.get(wiki))];
      for (let i = 0; i < titles.length; i += 40) {
        const batch = titles.slice(i, i + 40);
        let d = null;
        for (let t = 0; t < 3 && !d; t++)
          d = await fetch(`https://${wiki}.fandom.com/api.php?action=query&titles=${encodeURIComponent(batch.join('|'))}&prop=pageimages&piprop=thumbnail&pithumbsize=400&redirects=1&format=json`, {headers: {'User-Agent': UA}})
            .then((r) => (r.ok ? r.json() : {}))
            .catch(() => sleep(2000).then(() => null));
        const pages = Object.values(d?.query?.pages || {});
        const redirects = new Map([...(d?.query?.normalized || []), ...(d?.query?.redirects || [])].map((r) => [r.from, r.to]));
        for (const title of batch) {
          let to = title;
          for (let k = 0; k < 3 && redirects.has(to); k++) to = redirects.get(to);
          images[wiki + ':' + title] = pages.find((p) => p.title === to)?.thumbnail?.source || null;
        }
      }
    }
  }),
);
await writeFile(path.join(cache, 'fandom_cache.json'), JSON.stringify(images));

// ---------- Assemble ----------
const rejects = new Set(await readJSON(path.join(root, 'scripts/character-rejects.json'), []));
const GENERIC = /^(hero|villains|video-games|gamicus|cosplay|disney|marvel|dc|capcom|p__|annoyingorange|deathbattle|vsbattles|characterprofile|fictionalcharacters|nintendo|sega|crossover|joke-battles|loathsome-characters|female-villains|protagonist|antagonist|evil|pure-good|the-parody|ultimatepopculture|community|allthetropes|tropedia|mugen|black-plasma-studios|supersmashbros|smashbros|ssb)/;
const CROSSOVER = /smash bros|mario kart|mario party|kart racing|fortnite|marvel vs|vs\. capcom|ultimate alliance|injustice|dead by daylight|super meat boy|brawlhalla|multiversus|playstation all-stars|sonic & all-stars|kingdom hearts|lego |soulcalibur|tekken|street fighter x|dissidia|theatrhythm|hyrule warriors|fire emblem heroes|warriors/i;
const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
const wikiKey = (w) => norm(w.replace(/^[a-z]{2}(-[a-z]+)?\./, '').replace(/gamepedia|wiki|archive|fandom/g, '').replace(/\d+$/, ''));
const fits = (w, title) => {
  const k = wikiKey(w);
  return k.length >= 3 && (norm(title).includes(k) || (k.length >= 6 && k.includes(norm(title).slice(0, 6))));
};
const imageOf = (f) => images[split(f).join(':')] || null;
const pageTitle = (f) => decodeURIComponent(split(f)[1]).replace(/\s*\([^)]*\)$/, '').trim();
const seen = new Set();
const byHome = new Map();
for (const c of candidates) {
  const entries = [...new Set([...c.slugs].map((s) => entryById.get(slugToId.get(s))).filter(Boolean))];
  if (!entries.length) continue;
  const fandom = [...c.fandom];
  const score = (f) =>
    entries.filter((e) => !CROSSOVER.test(e.title) && fits(split(f)[0], e.title)).length * 2 +
    (entries.some((e) => fits(split(f)[0], e.title)) ? 2 : 0) +
    (GENERIC.test(split(f)[0]) ? 0 : 1);
  const f = fandom.filter((f) => imageOf(f) && !/\.(svg|gif)(\/|\?|$)/i.test(imageOf(f))).sort((a, b) => score(b) - score(a))[0];
  if (!f || score(f) === 0) continue;
  const image = imageOf(f).replace(/\/scale-to-width-down\/\d+/, '/scale-to-width-down/400');
  if (seen.has(image)) continue;
  seen.add(image);
  const wiki = split(f)[0];
  const home = [...entries].sort(
    (a, b) =>
      CROSSOVER.test(a.title) - CROSSOVER.test(b.title) ||
      fits(wiki, b.title) - fits(wiki, a.title) ||
      (a.year || 9999) - (b.year || 9999) ||
      rank.get(a.id) - rank.get(b.id),
  )[0];
  const character = {
    id: 'wd' + c.qid.slice(1),
    name: c.name,
    aliases: [...new Set([c.name, ...fandom.map(pageTitle)].filter((a) => a && a.length > 1))],
    image,
    difficulty: null,
    works: entries.map((e) => e.title),
  };
  byHome.set(home.id, [...(byHome.get(home.id) || []), character]);
}
const byTitle = new Map(pool.anime.map((e) => [e.title, e]));
const related = (a, b) => !!a && !!b && (a.id === b.id || (!!a.series && a.series === b.series));
const picks = new Map(pool.anime.map((e) => [e.id, (byHome.get(e.id) || []).sort((a, b) => b.works.length - a.works.length).slice(0, 4).filter((c) => !rejects.has(c.image))]));
const wikiByName = new Map();
for (const e of pool.anime) for (const c of picks.get(e.id)) wikiByName.set(c.name.toLowerCase(), [...(wikiByName.get(c.name.toLowerCase()) || []), {e, c}]);
for (const e of pool.anime) {
  let keep = picks.get(e.id);
  if (!keep.length)
    // IGDB fallback. IGDB merges namesakes (its Olivia is Fire Emblem's and Borderlands'), so a character is kept
    // only when every game it lists belongs to this game's series; one already drawn from the wiki in the same
    // series is not repeated, that portrait just gains this game as a work.
    keep = e.characters.filter((c) => {
      if (rejects.has(c.image) || !c.works.every((t) => related(byTitle.get(t), e))) return false;
      const twin = (wikiByName.get(c.name.toLowerCase()) || []).find((w) => related(w.e, e));
      if (twin) twin.c.works = [...new Set([...twin.c.works, e.title])];
      return !twin;
    });
  e.characters = keep;
  const first = keep[0];
  if (first) Object.assign(e, {character: first.name, characterAliases: first.aliases, characterImage: first.image, popularCharacter: first.name});
  else for (const key of ['character', 'characterAliases', 'characterImage']) delete e[key];
}
// Character difficulty follows the rank of their game, so every level has enough faces (as in the pool build).
const active = pool.anime.flatMap((e) => e.characters);
active.forEach((c, i) => (c.difficulty = i < active.length / 3 ? 'Easy' : i < (2 * active.length) / 3 ? 'Medium' : 'Hard'));
await writeFile(poolFile, JSON.stringify(pool) + (raw.endsWith('\n') ? '\n' : ''));
console.log(`${active.length} characters in ${pool.anime.filter((e) => e.characters.length).length} games`);
