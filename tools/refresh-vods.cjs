/**
 * Refresh the static Twitch catalog before publishing the site.
 * Requires Node.js, Microsoft Edge and playwright-core (development only).
 *   npm install --no-save --package-lock=false playwright-core
 *   node tools/refresh-vods.cjs
 *
 * Read only public listing metadata. If Twitch changes its page structure,
 * fail before replacing the last good catalog. No account or token is needed.
 */
const { chromium } = require('playwright-core');
const { writeFile } = require('node:fs/promises');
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

async function refresh() {
  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    const page = await browser.newPage({ locale: 'en-US' });
    await page.goto(listing, { waitUntil: 'domcontentloaded' });
    const cards = page.locator('[data-a-target^="video-tower-card-"] article');
    await cards.first().waitFor({ state: 'attached' });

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
        await cards.nth(index).waitFor({ state: 'attached', timeout: 6000 });
      } catch (error) {
        if (error.name !== 'TimeoutError') throw error;
        break;
      }
    }
    if (!videos.size) throw new Error('No videos found. Keeping the previous catalog.');
    const json = JSON.stringify([...videos.values()], null, 2);
    const header = "// Metadata from CutieBelle's public All Videos listing, newest first.";
    await writeFile(output, header + '\nconst twitchVideos = ' + json + ';\n');
    console.log('Updated', videos.size, 'videos in', output);
  } finally {
    await browser.close();
  }
}

refresh().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
