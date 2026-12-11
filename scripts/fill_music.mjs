// Music for the Soundtrack round (GameLoop) and the Theme songs round (ToonLoop): a 30-second iTunes preview per
// title, searched as "<title> original soundtrack" / "<title> theme song". Only originals are kept: covers,
// a-cappella, piano, 8-bit, remixes and lullaby albums are rejected, and the album or track has to name the
// title. A preview that matches several titles is dropped. Results are cached in .runtime/pool-build/itunes_cache.json;
// iTunes allows about 20 searches a minute, so a full run takes a while (it resumes).
//   node scripts/fill_music.mjs [--offline]   (then node scripts/split_pool.mjs)
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GAME = path.basename(root) === 'GameLoop' || (await readFile(path.join(root, 'core.js'), 'utf8')).includes("name: 'Soundtrack'");
const FIELD = GAME ? 'opening' : 'ending';
const SUFFIX = GAME ? ' original soundtrack' : ' theme song';
const cacheFile = path.join(root, '.runtime/pool-build/itunes_cache.json');
await mkdir(path.dirname(cacheFile), {recursive: true});
const cache = JSON.parse(await readFile(cacheFile, 'utf8').catch(() => '{}'));
const poolFile = path.join(root, 'data/pool.json');
const raw = await readFile(poolFile, 'utf8');
const pool = JSON.parse(raw);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (!process.argv.includes('--offline')) {
  let n = 0;
  for (const e of pool.anime) {
    const term = e.title + SUFFIX;
    if (term in cache) continue;
    for (;;) {
      const r = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=25&country=US`).catch(() => null);
      if (!r || r.status === 403 || r.status === 429) {
        await sleep(60000);
        continue;
      }
      const j = r.ok ? await r.json().catch(() => ({results: []})) : {results: []};
      cache[term] = (j.results || []).map((x) => ({t: x.trackName, c: x.collectionName, a: x.artistName, p: x.previewUrl, n: x.trackNumber, y: x.releaseDate?.slice(0, 4)}));
      break;
    }
    if (++n % 25 === 0) await writeFile(cacheFile, JSON.stringify(cache));
    await sleep(3000);
  }
  await writeFile(cacheFile, JSON.stringify(cache));
}

const norm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
const COVER = /cover|a ?cappella|acapella|piano|8[- ]?bit|chiptune|lo-?fi|remix|tribute|karaoke|lullab|nursery|music box|orchestral version|metal version|guitar version|ringtone|medley|made famous|in the style of|instrumental version|kids songs|workout|bossa|jazz version|cello|violin|harp|reimagined|epic version|rock version|parody|meditation|sleep|relax|sped[- ]up|trap|pop punk|mashup|hip hop rem|christmas version|\(reggae\)|jersey club|\(demo\)|sing along|computer game version|symphonic orchestra version|trombone version/i;
const COVER_ARTISTS = /countdown orchestra|sseebhna|everland|ace waters|renan javier cabrera|leyna robinson-stone|geek music|vg cover junkies|lunar beats|matthew d\. armstrong|canon herring|mike neumeyer|ketsuidesu|lankybox|imperial orchestra|smooth mcgroove|game & sound|8 bit universe|player piano|the video game players|kalimba|tiny tunes|slick town|painty the pirate|tv themes|the tv theme players|starlite|tribute|tv sounds unlimited|london music works|the hit crew|anime kei|the blue notes|twinkle twinkle|kids superstars|8-bit arcade|little ditto|imitator tots|the kidsters|cartoon theme players|fairy lullaby|anthouse beats|argent 8bit|trap geek|kf masterflash|speed geek|twinstrumental|voiceplay|club unicorn|kawaiola|the harmonicist|joseph caquias|amirul manaf|lil panadol|andrew karelin|megadriver|character music|rayden|nstens1117|sh4d0wstrider|dpinilla|ryans\.|little apple band|wackadoodles|pups superstars|hoopty do|blue brew music|the greatest bits|synthblade|crimson ensemble|mancala god|tamecheetah|nerika|king of summer|blaze n vill|kid jr\.|^ajb$|patrick kron|allison martin|^alala$|professor b|king steven|high form family|toonosaurs|toontown tooners|children superstars|kids music now|trap music now|electric wendigo|dominik hauser|the high death|r3tr0gr|dj rozwell|baby billy freeman|justcosplaysings|gzm music|enonymous|ethan storm|marc reift|daeus cannon|netheranimal|acenverse|user_bishop|evelyn tremble|central city music|cloudjumper|circusdream|jackie-o|freddy padilla|abeer ralhan|thomas straiton|miguel sandre|julian dubinsky|the rnf status|oscillian|kid cosmic|dr\. fang|the shoes|thomas beckman|daniel slabodar|brandon liew|classic hits on piano|bobmusic|julio miguel|cassarilla|flight 19|falkkone|richard cheese|carlx|dbhtz|dubstep|stuart petty|pop totz|yunomarr|deekompressors|ayhan music|jordan johansen|tico pereira|kevin hearn|cagayano|continuity error|dolphin smiling|ahnaldt101|swjonesmusic|brian hull|nitty gritty dirt band|prague festival orchestra|rockabye/i;
const SOUNDTRACK = /soundtrack|\bost\b|original score|original game|music from|game music|video game|original music|official music/i;
const THEME = /theme|main title|opening|intro|title song|end credits|soundtrack|\bsong\b/i;
// Every pool title, so a result that names a longer title (Assassin's Creed III for Assassin's Creed) is rejected.
const allTitles = pool.anime.flatMap((e) => [e.title, ...(e.aliases || [])].map((t) => ({id: e.id, t: String(t).toLowerCase()})));
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const mentions = (text, title) => new RegExp(`(^|[^\\p{L}\\p{N}])${escape(title)}($|[^\\p{L}\\p{N}])`, 'iu').test(text);
// The title has to stand on its own: "Inside (Original Soundtrack)" names Inside, "Inside Out" does not, and
// "Metal Gear Solid V: …" is not Metal Gear Solid.
const AFTER = String.raw`\s*($|[()\[\]\-–—:|,.!?"'“”‘’]|\s(original|ost|soundtrack|score|music|theme|main|official|vol\.?|volume|ep|the\s(game|movie|series|show|animated)|from|by|and|&|\d{4}))`;
const bounded = (text, title) => new RegExp(String.raw`(^|[^\p{L}\p{N}])` + escape(title) + AFTER, 'iu').test(text);
const OFFICIAL = /original (motion picture |game |video game |television |tv |series |)?(soundtrack|score)|from the (motion picture|original|netflix|series|television|tv)|music from|\bost\b/i;
// Titles whose best iTunes match is still the wrong work (a film score, another game, a fan upload): no music.
const rejects = new Set(JSON.parse(await readFile(path.join(root, 'scripts/music-rejects.json'), 'utf8').catch(() => '[]')));
function pick(e) {
  if (rejects.has(e.title)) return null;
  const list = cache[e.title + SUFFIX] || [];
  const own = [e.title, ...(e.aliases || [])].map((t) => String(t).toLowerCase()).filter((t) => t.length >= 2);
  const short = e.title.length <= 5;
  const named = (text) => own.some((t) => bounded(text, t));
  // Another pool entry whose title contains ours and is named here: a sequel, prequel or spin-off.
  const other = (text) => allTitles.some((x) => x.id !== e.id && x.t.length > e.title.length && own.some((t) => x.t.includes(t)) && mentions(text, x.t));
  // "<title> 2", "<title> III", "<title>: Something": a numbered or subtitled entry that is not this one.
  const sequel = (text) => own.some((t) => new RegExp(`${escape(t)}\\s*(\\d|ii\\b|iii\\b|iv\\b|v\\b|vi\\b|:|-\\s)`, 'i').test(text) && !own.some((u) => u.length > t.length && mentions(text, u)));
  const ok = list.filter((r) => {
    const text = `${r.t} | ${r.c}`;
    if (!/^https:\/\/audio-ssl\.itunes\.apple\.com\//.test(r.p || '') || COVER.test(text) || COVER.test(r.a || '') || COVER_ARTISTS.test(r.a || '')) return false;
    if (other(text) || sequel(text)) return false;
    if (short && !(named(r.c) && OFFICIAL.test(r.c))) return false;
    return GAME ? named(r.c) && SOUNDTRACK.test(text) : (named(r.t) || named(r.c)) && THEME.test(text) && (named(r.c) || /theme|title|opening|intro/i.test(r.t));
  });
  const score = (r) =>
    (OFFICIAL.test(r.c) ? 4 : 0) +
    (/main theme|title theme|theme song|main title|opening|intro/i.test(r.t) ? 4 : /theme/i.test(r.t) ? 3 : 0) +
    (named(r.t) ? 2 : 0) +
    (r.n === 1 ? 2 : r.n <= 3 ? 1 : 0);
  return ok.sort((a, b) => score(b) - score(a))[0] || null;
}
const picks = new Map(pool.anime.map((e) => [e.id, pick(e)]));
const used = new Map();
for (const r of picks.values()) if (r) used.set(r.p, (used.get(r.p) || 0) + 1);
const tercile = (i, n) => (i < n / 3 ? 'Easy' : i < (2 * n) / 3 ? 'Medium' : 'Hard');
const eligible = pool.anime.filter((e) => picks.get(e.id) && used.get(picks.get(e.id).p) === 1);
for (const e of pool.anime) delete e[FIELD];
eligible.forEach((e, i) => {
  const r = picks.get(e.id);
  e[FIELD] = {audio: r.p, song: r.t, artist: r.a, difficulty: tercile(i, eligible.length)};
});
await writeFile(poolFile, JSON.stringify(pool) + (raw.endsWith('\n') ? '\n' : ''));
const searched = pool.anime.filter((e) => e.title + SUFFIX in cache).length;
console.log(`${eligible.length} of ${pool.anime.length} titles have ${GAME ? 'a soundtrack' : 'a theme song'} (${searched} searched so far)`);
