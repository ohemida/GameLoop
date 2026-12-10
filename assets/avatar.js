export const FRAMES = [
  {id: 'classic', name: 'Classic', description: 'The original GameLoop profile.', price: 0},
  {id: 'silver', name: 'Silver cartridge', description: 'A polished outline, fresh out of the box.', price: 250},
  {id: 'orbit', name: 'Respawn ring', description: 'Two rings, one more life.', price: 650},
  {id: 'starlit', name: 'Power star', description: 'A constellation of power-ups around your alias.', price: 1600},
  {id: 'fern', name: 'Forest level', description: 'Leafy corners from the first world map.', price: 400},
  {id: 'ink', name: 'Pixel border', description: 'A chunky 8-bit frame, pixel by pixel.', price: 900},
  {id: 'lunar', name: 'Night stage', description: 'A crescent over the final level.', price: 2200},
  {id: 'sakura', name: 'Heart container', description: 'One more heart for your profile.', price: 1200},
  {id: 'neon', name: 'Arcade neon', description: 'Cabinet glow that shifts from pink to cyan.', price: 3000},
  {id: 'ember', name: 'Boss crown', description: 'A smouldering ring with the final boss’s crown.', price: 4000},
  {id: 'aurora', name: 'Shader glow', description: 'Colours that cycle like a fancy shader.', price: 5500},
  {id: 'holo', name: 'Rare foil', description: 'The shine of a collector’s edition.', price: 7500},
  {id: 'galaxy', name: 'Warp zone', description: 'A deep-space ring with orbiting stars.', price: 10000},
  {id: 'gl-pipe', name: 'Warp pipe', description: 'A green pipe rim. Where does it lead?', price: 1800},
  {id: 'gl-ring', name: 'Ring rush', description: 'A spinning gold ring for speed collectors.', price: 2400},
  {id: 'gl-ball', name: 'Capture ball', description: 'Red on top, white below, a button on the side.', price: 3200},
  {id: 'gl-chomp', name: 'Dot muncher', description: 'A hungry yellow ring chasing three dots.', price: 2000},
  {id: 'gl-blocky', name: 'Blocky green', description: 'Pixel grass, block by block.', price: 1500},
  {id: 'gl-triangles', name: 'Golden triangles', description: 'Three golden triangles above your alias.', price: 5000},
];

const frames = new Set(FRAMES.map(({id}) => id));
const profilePicture = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const privatePicture = /^\/api\/account\/picture\?v=\d+$/;

export function avatarMarkup(name, url, esc, frame, {variant = 'player-avatar', initials, alt} = {}) {
  const ring = frames.has(frame) ? frame : 'classic';
  const fallback =
    initials ??
    Array.from(name || '?')
      .slice(0, variant === 'player-avatar' ? 1 : 2)
      .join('')
      .toUpperCase();
  const owned = variant.includes('appearance-avatar') || variant === 'avatar';
  const picture = profilePicture.test(url) || (owned && privatePicture.test(url));
  const content = picture
    ? `<img class="avatar-image${owned ? ' own-profile-picture' : ''}" src="${url}" alt="${esc(alt || '')}" decoding="async">`
    : esc(fallback);
  return `<span class="gameloop-avatar ${variant} frame-${ring}"${alt && picture ? '' : ' aria-hidden="true"'}>${content}</span>`;
}
