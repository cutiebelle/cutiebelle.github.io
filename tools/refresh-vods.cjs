/**
 * Refresh the static Twitch catalog before publishing the site.
 * Requires Node.js, Edge on Windows or Chrome on Linux, and playwright-core (development only).
 *   npm install --no-save --package-lock=false playwright-core@1.66.1
 *   node tools/refresh-vods.cjs
 *
 * Read only public listing metadata. If Twitch changes its page structure,
 * fail before replacing the last good catalog. No account or token is needed.
 */
const { chromium } = require('playwright-core');
const { readFile, writeFile } = require('node:fs/promises');
const { resolve } = require('node:path');

const listing = 'https://www.twitch.tv/cutiebelle/videos?filter=all&sort=time';
const output = resolve(__dirname, '..', 'vod-data.js');

async function readCard(card) {
  await card.scrollIntoViewIfNeeded();
  const thumbnail = card.locator('a[href*="/videos/"] img').first();
  await thumbnail.waitFor({ state: 'attached' });
  const video = await card.evaluate((element) => {
    const link = element.querySelector('a[href*="/videos/"]');
    const image = element.querySelector('a[href*="/videos/"] img');
    // The channel page uses relative dates. The thumbnail contains the stream start in seconds.
    const timestamp = image.src.match(/_(\d{10})\//)?.[1];
    return {
      id: link.pathname.match(/^\/videos\/(\d+)/)?.[1],
      title: link.textContent.trim(),
      date: timestamp && new Date(Number(timestamp) * 1000).toISOString(),
      duration: image.closest('a').innerText.match(/\b(?:\d+:)?\d+:\d{2}\b/)?.[0],
      thumbnail: image.src,
    };
  });

  if (
    !Object.values(video).every(Boolean) ||
    new URL(video.thumbnail).origin !== 'https://static-cdn.jtvnw.net'
  ) {
    throw new Error('Incomplete video metadata. Check the Twitch listing for markup changes.');
  }
  return video;
}

async function readListing(browser) {
  const page = await browser.newPage({ locale: 'en-US' });
  try {
    const response = await page.goto(listing, { waitUntil: 'domcontentloaded' });
    if (!response?.ok() || new URL(page.url()).pathname !== '/cutiebelle/videos') {
      throw new Error('Twitch did not return the channel video listing.');
    }

    // A missing grid is not proof that the final recording expired.
    await page.getByText('All Videos', { exact: true }).first().waitFor();
    const cards = page.locator('[data-a-target^="video-tower-card-"] article');
    const empty = page.getByText('No videos found.', { exact: true });
    await cards.first().or(empty).first().waitFor();
    if ((await empty.isVisible()) && !(await cards.count())) return [];

    // Scrolling loads more rows. Stop once the last card no longer triggers a new page.
    const videos = new Map();
    let index = 0;
    while (true) {
      const count = await cards.count();
      for (; index < count; index++) {
        const video = await readCard(cards.nth(index));
        videos.set(video.id, video);
      }
      await cards.last().scrollIntoViewIfNeeded();
      try {
        await cards.nth(index).waitFor({ state: 'attached', timeout: 10000 });
      } catch (error) {
        if (error.name !== 'TimeoutError') throw error;
        break;
      }
    }
    if (!videos.size) throw new Error('Twitch returned an incomplete listing.');
    return [...videos.values()];
  } finally {
    await page.close();
  }
}

// Twitch can stop loading midway through a long listing. Confirm removals,
// including a completely empty channel, in an independent browser context.
async function verifiedListing(previous, read) {
  const videos = await read();
  const ids = new Set(videos.map((video) => video.id));
  const removed = previous.filter((video) => !ids.has(video.id));
  if (removed.length) {
    const confirmation = await read();
    if (confirmation.length !== ids.size || confirmation.some((video) => !ids.has(video.id))) {
      throw new Error('Twitch listings disagree. Keeping the previous catalog.');
    }
  }

  const added = videos.length - previous.length + removed.length;
  console.log(
    `Twitch VODs: ${videos.length} available, ${added} added, ${removed.length} removed.`,
  );
  return videos;
}

async function refresh() {
  // Parse the generated JSON without executing repository or Twitch content.
  const source = await readFile(output, 'utf8');
  const previous = JSON.parse(source.slice(source.indexOf('['), source.lastIndexOf(']') + 1));
  const channel = process.platform === 'win32' ? 'msedge' : 'chrome';
  const browser = await chromium.launch({ channel });
  try {
    const videos = await verifiedListing(previous, () => readListing(browser));
    const json = JSON.stringify(videos, null, 2);
    const header = "// Metadata from CutieBelle's public All Videos listing, newest first.";
    await writeFile(output, header + '\nconst twitchVideos = ' + json + ';\n');
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  refresh().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}

module.exports = { verifiedListing };
