"""Local cosmetic catalogue. Prices and item types mirror the cloud catalogue."""

ITEMS = (
    ('silver', 'Silver cartridge', 250, 'frame'),
    ('orbit', 'Respawn ring', 650, 'frame'),
    ('starlit', 'Power star', 1600, 'frame'),
    ('fern', 'Forest level', 400, 'frame'),
    ('ink', 'Pixel border', 900, 'frame'),
    ('lunar', 'Night stage', 2200, 'frame'),
    ('sakura', 'Heart container', 1200, 'frame'),
    ('neon', 'Arcade neon', 3000, 'frame'),
    ('ember', 'Boss crown', 4000, 'frame'),
    ('aurora', 'Shader glow', 5500, 'frame'),
    ('holo', 'Rare foil', 7500, 'frame'),
    ('galaxy', 'Warp zone', 10000, 'frame'),
    ('title-rookie', 'Player One', 0, 'title'),
    ('title-sleuth', 'Screenshot Sleuth', 350, 'title'),
    ('title-oracle', 'Artwork Ace', 500, 'title'),
    ('title-otaku', 'Certified Gamer', 1200, 'title'),
    ('title-sensei', 'Speedrunner', 2800, 'title'),
    ('title-legend', 'Loop Legend', 6500, 'title'),
    ('name-sakura', 'Power-up pink', 300, 'name'),
    ('name-ice', 'Ice level', 500, 'name'),
    ('name-gold', 'Gold coin', 1200, 'name'),
    ('name-sunset', 'Synthwave', 2500, 'name'),
    ('name-aurora', 'RGB shimmer', 6000, 'name'),
    ('banner-dusk', 'Title screen', 350, 'banner'),
    ('banner-sakura', 'Pixel hills', 900, 'banner'),
    ('banner-manga', 'CRT scanlines', 1600, 'banner'),
    ('banner-city', 'Arcade city', 2800, 'banner'),
    ('banner-stars', 'Space shooter', 5000, 'banner'),
    ('effect-sparkle', 'Power-up', 500, 'effect'),
    ('effect-sakura', 'Coin shower', 1200, 'effect'),
    ('effect-confetti', 'Pixel confetti', 2500, 'effect'),
    ('effect-fireworks', 'Level clear', 5500, 'effect'),
)
COSMETICS = {item: {'id': item, 'name': name, 'price': price, 'type': kind} for item, name, price, kind in ITEMS}
DEFAULT_SLOTS = {'title': 'title-rookie', 'name': None, 'banner': None, 'effect': None}
DEFAULT_LOOK = {'frame': 'classic', 'title': 'title-rookie', 'nameStyle': None, 'banner': None}
