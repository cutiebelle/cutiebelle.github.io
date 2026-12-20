// Use a single Twitch player, created only after a viewer selects a recording.
const catalog = document.querySelector('.video-grid');
const search = document.querySelector('input');
const sort = document.querySelector('select');
const cardTemplate = document.querySelector('#video-card');
const theater = document.querySelector('dialog');
const player = document.querySelector('#player');
const watchLink = document.querySelector('.watch');
const statusText = document.querySelector('[role="status"]');
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });
let results = [];
let selected;

function formatDate(video) {
  return dateFormat.format(new Date(video.date));
}

function seconds(duration) {
  return duration.split(':').reduce((total, part) => total * 60 + Number(part), 0);
}

function renderCard(video, index) {
  const card = cardTemplate.content.firstElementChild.cloneNode(true);
  const image = card.querySelector('img');
  if (index >= 6) image.loading = 'lazy';
  image.onerror = () => (image.hidden = true);
  image.src = video.thumbnail;
  card.querySelector('.duration').textContent = video.duration;
  const date = card.querySelector('time');
  date.dateTime = video.date;
  date.append(formatDate(video));

  // Leave chat commands out of the cards. The player shows the full stream title.
  const title = video.title.replace(/\s*(?:🐛\s*)?!\w+.*$/u, '').trim() || video.title;
  card.querySelector('.title').textContent = title;
  card.onclick = () => openVideo(video);
  return card;
}

function renderList() {
  const query = search.value.trim().toLowerCase();
  results = twitchVideos.filter((video) =>
    (video.title + ' ' + formatDate(video)).toLowerCase().includes(query),
  );
  if (sort.value === 'long' || sort.value === 'short') {
    results.sort((a, b) => seconds(b.duration) - seconds(a.duration));
  }
  if (sort.value === 'old' || sort.value === 'short') results.reverse();
  catalog.replaceChildren(...results.map(renderCard));
  statusText.className = results.length ? 'sr' : '';
  statusText.textContent = results.length
    ? results.length + ' videos'
    : query
      ? 'No matching videos. Try another title or date.'
      : 'No recordings available right now.';
}

// Twitch needs a real parent hostname and at least 400 by 300 CSS pixels.
// Keep a direct link available for small phones and file-based previews.
function mountPlayer() {
  if (!theater.open) return;
  const hosted = location.protocol === 'https:' || location.hostname === 'localhost';
  if (!hosted || player.clientWidth < 400) {
    if (player.querySelector('.poster')?.dataset.video === selected.id) return;
    const message = document.createElement('p');
    message.textContent = hosted
      ? 'Rotate your phone for the embedded player or watch on Twitch.'
      : 'Embedded playback needs HTTPS or localhost. You can watch on Twitch instead.';
    const poster = document.createElement('a');
    poster.className = 'poster';
    poster.dataset.video = selected.id;
    poster.href = watchLink.href;
    poster.target = '_blank';
    poster.rel = 'noopener';
    poster.setAttribute('aria-label', 'Play on Twitch');
    const image = new Image();
    image.alt = '';
    image.src = selected.thumbnail;
    poster.append(image, cardTemplate.content.querySelector('.play').cloneNode(true));
    player.replaceChildren(poster, message);
    return;
  }

  if (player.querySelector('iframe')?.dataset.video === selected.id) return;
  const frame = document.createElement('iframe');
  const params = new URLSearchParams({
    video: 'v' + selected.id,
    parent: location.hostname,
    autoplay: 'true',
  });
  frame.src = 'https://player.twitch.tv/?' + params;
  frame.dataset.video = selected.id;
  frame.title = 'Twitch video: ' + selected.title;
  frame.allow = 'autoplay; fullscreen; picture-in-picture';
  frame.allowFullscreen = true;
  player.replaceChildren(frame);
}

function openVideo(video) {
  selected = video;
  watchLink.href = 'https://www.twitch.tv/videos/' + video.id;
  document.querySelector('#video-title').textContent = video.title;
  document.querySelector('#video-meta').textContent =
    formatDate(video) + ' · ' + video.duration;
  for (const button of theater.querySelectorAll('.player-details button')) {
    button.disabled = results.length < 2;
  }
  if (!theater.open) theater.showModal();
  theater.scrollTop = 0;
  mountPlayer();
}

function stepVideo(delta) {
  if (results.length < 2) return;
  const index = (results.indexOf(selected) + delta + results.length) % results.length;
  openVideo(results[index]);
}

search.oninput = renderList;
sort.onchange = renderList;
theater.querySelector('[data-icon="close"]').onclick = () => theater.close();
theater.querySelector('[data-icon="prev"]').onclick = () => stepVideo(-1);
theater.querySelector('[data-icon="next"]').onclick = () => stepVideo(1);
theater.onkeydown = (event) => {
  if (event.key === 'ArrowLeft') stepVideo(-1);
  if (event.key === 'ArrowRight') stepVideo(1);
};
theater.onclick = (event) => {
  if (event.target === theater) theater.close();
};
theater.onclose = () => player.replaceChildren();
new ResizeObserver(mountPlayer).observe(player);
renderList();
