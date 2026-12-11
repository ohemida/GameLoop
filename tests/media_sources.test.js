// Every image host in the shipped pool must pass the sealed-media allowlist; otherwise ranked
// Daily/Infinity/Duel images 404 ("Unknown media."). This broke when the allowlist was copied from AniLoop.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sealMedia, mediaResponse} from '../cloud/media.js';

const pool = JSON.parse(readFileSync(new URL('../data/pool.json', import.meta.url), 'utf8'));
const entries = pool.anime || pool;
const hosts = new Map();
for (const url of JSON.stringify(entries).match(/https:\/\/[^"\s]+/g) || []) {
  if (!/\.(jpe?g|png|webp|gif)\b|\/images?\//i.test(url)) continue;
  const host = new URL(url).host;
  if (!hosts.has(host)) hosts.set(host, url);
}

test('pool has image hosts to check', () => assert.ok(hosts.size > 0));

for (const [host, url] of hosts)
  test(`sealed media accepts pool images from ${host}`, async () => {
    const token = await sealMedia('test-secret', {u: url, w: 360});
    const response = await mediaResponse('test-secret', token, async () => new Response('img'));
    assert.equal(response.status, 200, await response.text());
  });
