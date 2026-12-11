// Client catalogue for cosmetics besides frames. Ids and prices must match
// cloud/engine.js (checked by tests/cosmetics.test.js); the server is authoritative.
export const COSMETIC_TYPES = [
  {
    type: 'title',
    tab: 'titles',
    label: 'Titles',
    heading: 'Say who you are.',
    text: 'A short title under your name, shown to friends and on the leaderboard.',
  },
  {
    type: 'name',
    tab: 'names',
    label: 'Name colours',
    heading: 'Make your name stand out.',
    text: 'Colours and shimmers for your username wherever other players see it.',
  },
  {
    type: 'banner',
    tab: 'banners',
    label: 'Banners',
    heading: 'Your card, your scene.',
    text: 'A backdrop behind your card in the friends list and on the leaderboard podium.',
  },
  {
    type: 'effect',
    tab: 'effects',
    label: 'Effects',
    heading: 'Celebrate every good guess.',
    text: 'A short animation that plays on your screen when you answer correctly.',
  },
];

export const COSMETIC_ITEMS = [
  {id: 'title-rookie', type: 'title', name: 'Player One', price: 0, description: 'Press start.'},
  {
    id: 'title-sleuth',
    type: 'title',
    name: 'Screenshot Sleuth',
    price: 350,
    description: 'One frame is all it takes.',
  },
  {id: 'title-oracle', type: 'title', name: 'Soundtrack Sage', price: 500, description: 'Knows a game by its first few notes.'},
  {
    id: 'title-otaku',
    type: 'title',
    name: 'Certified Gamer',
    price: 1200,
    description: 'The backlog speaks for itself.',
  },
  {id: 'title-sensei', type: 'title', name: 'Speedrunner', price: 2800, description: 'Any% quiz, no resets.'},
  {
    id: 'title-legend',
    type: 'title',
    name: 'Loop Legend',
    price: 6500,
    description: 'Reserved for the truly dedicated.',
  },
  {id: 'name-sakura', type: 'name', name: 'Power-up pink', price: 300, description: 'Bright as a fresh power-up.'},
  {id: 'name-ice', type: 'name', name: 'Ice level', price: 500, description: 'Cool, crisp and slippery.'},
  {id: 'name-gold', type: 'name', name: 'Gold coin', price: 1200, description: 'A warm metallic gradient.'},
  {id: 'name-sunset', type: 'name', name: 'Synthwave', price: 2500, description: 'Orange fading into violet, straight from the arcade.'},
  {
    id: 'name-aurora',
    type: 'name',
    name: 'RGB shimmer',
    price: 6000,
    description: 'An animated gaming-keyboard rainbow.',
  },
  {id: 'banner-dusk', type: 'banner', name: 'Title screen', price: 350, description: 'The original GameLoop evening sky.'},
  {id: 'banner-sakura', type: 'banner', name: 'Pixel hills', price: 900, description: 'Blocky hills under a pixel sky.'},
  {id: 'banner-manga', type: 'banner', name: 'CRT scanlines', price: 1600, description: 'Green phosphor and scanlines.'},
  {id: 'banner-city', type: 'banner', name: 'Arcade city', price: 2800, description: 'A rain-soaked skyline of cabinets.'},
  {id: 'banner-stars', type: 'banner', name: 'Space shooter', price: 5000, description: 'Deep space between two waves.'},
  {id: 'effect-sparkle', type: 'effect', name: 'Power-up', price: 500, description: 'A quick burst of power-up sparkles.'},
  {
    id: 'effect-sakura',
    type: 'effect',
    name: 'Coin shower',
    price: 1200,
    description: 'Gold coins rain down.',
  },
  {id: 'effect-confetti', type: 'effect', name: 'Pixel confetti', price: 2500, description: 'Square confetti in every palette colour.'},
  {
    id: 'effect-fireworks',
    type: 'effect',
    name: 'Level clear',
    price: 5500,
    description: 'Fireworks for a cleared level.',
  },
  {id: 'gl-title-1up', type: 'title', name: 'Extra Life', price: 400, description: 'Collected one more try.'},
  {id: 'gl-title-code', type: 'title', name: '↑↑↓↓←→←→BA', price: 900, description: 'You know the code.'},
  {id: 'gl-title-alone', type: 'title', name: 'Dangerous to Go Alone', price: 1500, description: 'Take this title.'},
  {id: 'gl-title-cake', type: 'title', name: 'The Cake Is a Lie', price: 2200, description: 'Still waiting for dessert.'},
  {id: 'gl-name-pipe', type: 'name', name: 'Pipe green', price: 400, description: 'Fresh from the warp zone.'},
  {id: 'gl-name-ring', type: 'name', name: 'Ring gold', price: 800, description: 'A shining gold gradient.'},
  {id: 'gl-banner-warp', type: 'banner', name: 'Warp world', price: 1800, description: 'Blue sky, brick floor and a green pipe.'},
  {id: 'gl-banner-maze', type: 'banner', name: 'Maze chase', price: 2600, description: 'Blue walls, pellets and a dark maze.'},
  {id: 'gl-banner-blocks', type: 'banner', name: 'Falling blocks', price: 3400, description: 'A stack of coloured blocks waiting for a line.'},
  {id: 'gl-effect-rings', type: 'effect', name: 'Ring scatter', price: 1800, description: 'Gold rings burst out of you.'},
  {id: 'gl-effect-1up', type: 'effect', name: '1-UP', price: 2600, description: 'A green 1-UP for every good guess.'},
  {id: 'gl-effect-lines', type: 'effect', name: 'Line clear', price: 3800, description: 'Coloured blocks clear the screen.'},
  {id: 'gl-title-speedrun', type: 'title', name: 'Any% Runner', price: 600, description: 'Skips every cutscene.'},
  {id: 'gl-title-pause', type: 'title', name: 'No Pause Needed', price: 1100, description: 'Plays straight through.'},
  {id: 'gl-title-boss', type: 'title', name: 'Final Boss', price: 1800, description: 'The last name on the leaderboard you want to meet.'},
  {id: 'gl-title-gg', type: 'title', name: 'GG', price: 2600, description: 'Good game, every game.'},
  {id: 'gl-name-crt', type: 'name', name: 'CRT magenta', price: 600, description: 'A scanline glow in hot pink.'},
  {id: 'gl-name-plasma', type: 'name', name: 'Plasma cyan', price: 1400, description: 'Cyan fading into electric blue.'},
  {id: 'gl-banner-arcade', type: 'banner', name: 'Arcade row', price: 2000, description: 'Three cabinets glowing in the dark.'},
  {id: 'gl-banner-dungeon', type: 'banner', name: 'Torch dungeon', price: 2400, description: 'Stone walls lit by two torches.'},
];

const byId = new Map(COSMETIC_ITEMS.map((item) => [item.id, item]));
const valid = (id, type) => byId.get(id)?.type === type;
export const cosmeticItem = (id) => byId.get(id) || null;
export const titleText = (id) => (valid(id, 'title') ? byId.get(id).name : '');

/** Username (with name colour) and optional title, HTML-escaped. */
export function nameMarkup(username, look = {}, esc) {
  const style = valid(look?.nameStyle, 'name') ? ` ${look.nameStyle}` : '';
  const title = titleText(look?.title);
  return `<span class="player-name${style}">${esc(username)}</span>${title ? `<small class="player-title">${esc(title)}</small>` : ''}`;
}

/** Class for a card banner, or an empty string. */
export const bannerClass = (look) => (valid(look?.banner, 'banner') ? ` has-banner ${look.banner}` : '');

const PARTICLES = {
  'gl-effect-rings': {count: 24, glyphs: ['img:assets/cosmetics/p-ring.svg'], colors: ['#ffd23f', '#ffe680', '#e0a800']},
  'gl-effect-1up': {count: 12, glyphs: ['1UP'], colors: ['#5fe35f', '#9dff8a']},
  'gl-effect-lines': {count: 40, glyphs: ['■'], colors: ['#00d8e8', '#f0a000', '#a000f0', '#f0e000', '#00d000', '#e82020']},
  'effect-sparkle': {count: 22, glyphs: ['✦', '✧', '⋆'], colors: ['#fff6c9', '#ffe08a', '#ffffff']},
  'effect-sakura': {count: 24, glyphs: ['img:assets/cosmetics/p-coin.svg'], colors: ['#ffd84a', '#ffbf1f', '#fff1a6']},
  'effect-confetti': {count: 40, glyphs: ['■', '▪'], colors: ['#ff4f6d', '#ffd84a', '#4fe3ff', '#7dff6b', '#b18cff']},
  'effect-fireworks': {count: 36, glyphs: ['✺', '✹', '·'], colors: ['#ffb347', '#ff6bd6', '#6bc8ff', '#fff27a']},
};

/** Plays a celebration effect once. Does nothing for reduced-motion users. */
export function celebrate(effect) {
  const spec = PARTICLES[effect];
  if (!spec || typeof document === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelector('.celebration')?.remove();
  const layer = document.createElement('div');
  layer.className = `celebration ${effect}`;
  layer.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < spec.count; i++) {
    const p = document.createElement('span');
    const glyph = spec.glyphs[i % spec.glyphs.length];
    if (glyph.startsWith('img:')) {
      const img = document.createElement('img');
      img.src = glyph.slice(4);
      img.alt = '';
      p.append(img);
    } else p.textContent = glyph;
    p.style.setProperty('--x', `${Math.round(Math.random() * 100)}vw`);
    p.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 30)}vw`);
    p.style.setProperty('--delay', `${Math.round(Math.random() * 350)}ms`);
    p.style.setProperty('--size', `${(0.8 + Math.random() * 1.1).toFixed(2)}rem`);
    p.style.setProperty('--spin', `${Math.round((Math.random() - 0.5) * 720)}deg`);
    p.style.color = spec.colors[i % spec.colors.length];
    layer.append(p);
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), 2400);
}
