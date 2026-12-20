const { test } = require('node:test');
const assert = require('node:assert/strict');
const { verifiedListing } = require('./refresh-vods.cjs');

const previous = [{ id: '2' }, { id: '1' }];

test('adds new VODs and removes confirmed expirations in Twitch order', async () => {
  const current = [{ id: '3' }, { id: '2' }];
  const reads = [current, current];
  assert.deepEqual(await verifiedListing(previous, () => reads.shift()), current);
  assert.equal(reads.length, 0);
});

test('rejects a partially loaded listing', async () => {
  const reads = [[previous[0]], previous];
  await assert.rejects(
    verifiedListing(previous, () => reads.shift()),
    /disagree/,
  );
});

test('removes the last recording only after two explicit empty listings', async () => {
  const reads = [[], []];
  assert.deepEqual(await verifiedListing(previous, () => reads.shift()), []);
  assert.equal(reads.length, 0);
});

test('propagates Twitch failures during confirmation', async () => {
  let attempt = 0;
  await assert.rejects(
    verifiedListing(previous, () => {
      if (attempt++) throw new Error('Twitch timed out');
      return [];
    }),
    /timed out/,
  );
});
