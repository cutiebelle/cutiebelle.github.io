// Gallery content is displayed in the order listed below.
const CYCLE_INTERVAL_MS = 5000;

// Supply matching WebP files in thumbs/ and full/. The first variant uses the
// base filename (9k.webp). Later variants add a suffix (9k_blue.webp).
// In profiles/, use the same filename for a 720x540 WebP sprite with the
// two background views side by side, each 360x540. Keep the side view facing inward.
// Omit variants for single images. Add any new color keys to swatchColors.
const avatars = [
  {
    name: 'Default',
    file: 'default',
    description: 'Sheer black top, shorts and thigh-high boots',
  },
  {
    name: '9k',
    file: '9k',
    description: 'Off-the-shoulder dress with a lace hem',
    variants: ['black', 'blue', 'purple', 'red', 'wine'],
  },
  {
    name: 'Casual',
    file: 'casual',
    description: 'Cropped sweater and short skirt',
  },
  {
    name: 'Christmas Bikini',
    file: 'christmas_bikini',
    sideOnLeft: true,
    description: 'Santa hat, fur-trimmed bikini and red stockings',
    variants: ['red', 'alt'],
  },
  {
    name: 'Chudzilla',
    file: 'chudzilla',
    wide: true,
    description: 'Mint green monster with blue fins',
  },
  {
    name: 'Cozy Comfort',
    file: 'cozycomfort',
    description: 'Oversized sweater and stockings',
    variants: ['black', 'white'],
  },
  {
    name: 'Gemini',
    file: 'gemini',
    description: 'Pointed ears, harness straps and platform boots',
  },
  {
    name: 'Jessie',
    file: 'jessie',
    description: 'Magenta hair and a heart cutout dress',
    variants: ['white', 'dark'],
  },
  {
    name: 'KDA',
    file: 'kda',
    description: 'Jacket with a red tie and dark trousers',
  },
  {
    name: 'Kelvyn',
    file: 'kelvyn',
    description: 'Short dark hair and black two-piece',
  },
  {
    name: 'Knitmas',
    file: 'knitmas',
    sideOnLeft: true,
    description: 'Reindeer antlers, knit sweater and white stockings',
  },
  {
    name: 'Latex Suit',
    file: 'latex_suit',
    description: 'Glossy black catsuit',
  },
  {
    name: 'Minecraft',
    file: 'minecraft',
    wide: true,
    description: 'Blocky character in green and black',
  },
  {
    name: 'Minion',
    file: 'minion',
    description: 'Yellow character in blue overalls',
  },
  {
    name: 'Penguin',
    file: 'penguin',
    wide: true,
    description: 'Black and white penguin costume',
  },
  {
    name: 'Seal',
    file: 'seal',
    description: 'Brown seal standing on flippers',
  },
  {
    name: 'Wulf',
    file: 'wulf',
    description: 'Dark wolf ears and a fluffy tail',
  },
];

// Fan Art uses one file in art/ for both sizes. Keep filename capitalization
// intact and link the artist's name to the original post or profile.
const artworks = [
  {
    name: 'Arara Vilano',
    file: 'arara',
    description: 'Relaxing on a beach chair',
    url: 'https://x.com/AraraVilano/status/2073993468154679568',
  },
  {
    name: 'JenniferRDarts',
    file: 'Requests_July',
    description: 'Figure study on a white background',
    url: 'https://x.com/jenniferrdarts',
  },
  {
    name: 'JenniferRDarts',
    file: 'Belle_Render',
    description: 'Portrait among fireflies',
    url: 'https://x.com/jenniferrdarts',
  },
  {
    name: 'SiwonVR',
    file: 'chudzilla_side_eye',
    description: 'Chudzilla giving a sideways glance',
    url: 'https://siwonart.carrd.co/',
  },
  {
    name: 'RazorTheDoll',
    file: 'IMG_9108',
    description: 'Group of animal characters',
    url: 'https://www.instagram.com/p/DgIBb5OI_Hn/',
  },
  {
    name: 'RazorTheDoll',
    file: 'IMG_9353',
    description: 'Taco Belle illustration',
    url: 'https://www.instagram.com/p/DgzwEWgowfy/',
  },
  {
    name: 'Moona',
    file: 'kelvynbelle',
    description: 'Two friends by a bridge',
    url: 'https://x.com/moonaVR',
  },
  {
    name: 'WolfMagic9',
    file: 'Belle_11-15-26-11-17-26',
    description: 'Portrait against turquoise',
    url: 'https://x.com/wolfmagic9_/status/2123187000845255040',
  },
  {
    name: 'Vectorito',
    file: 'vectoritoART',
    description: 'Cat ears and green swimwear by the sea',
    url: 'https://x.com/_vectorito_/status/2066927006399303891',
  },
];

const swatchColors = {
  black: '#23212b',
  blue: '#4269be',
  purple: '#9660ab',
  red: '#cc3743',
  wine: '#831b44',
  alt: '#f3d6c6',
  white: '#fff',
  dark: '#384155',
};

const iconPaths = {
  person: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0Z',
  palette: 'M12 3a9 9 0 1 0 0 18c4 0-2-6 4-6 8 0 6-12-4-12ZM7 12h.3M10 8h.3M15 8h.3M17 11h.3',
  external: 'M6 18 18 6M7 6h11v11',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  expand: 'M14 5h5v5m0-5-6 6M5 14v5h5m-5 0 6-6',
  close: 'M6 6l12 12M6 18 18 6',
  prev: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
};

// Shared page state. Both HTML files load this script with defer.
const isFanArt = document.body.dataset.gallery === 'art';
const gallery = document.querySelector('#gallery');
const dialog = document.querySelector('dialog');
const previewImage = dialog.querySelector('.preview img');
const previewOptions = dialog.querySelector('#options');
const viewSwitch = document.querySelector('.views');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const cycleSwitch = document.querySelector('.cycle');
const searchInput = document.querySelector('.search input');
const layoutButtons = document.querySelectorAll('.layouts button');

// Each card and its expanded preview share one selection.
const entries = (isFanArt ? artworks : avatars).map((entry) => ({
  variants: [],
  ...entry,
  variantIndex: 0,
  card: document.createElement('article'),
}));
let activeItem;

// Icons and toolbar
function gridIcon(columns) {
  const cellSize = 21 / columns;
  const squareSize = cellSize - 3;
  const squares = [];
  for (let row = 0; row < columns; row++) {
    for (let column = 0; column < columns; column++) {
      const x = 3 + column * cellSize;
      const y = 3 + row * cellSize;
      squares.push(
        `<rect x="${x}" y="${y}" width="${squareSize}" height="${squareSize}" rx="1.2" fill="currentColor"/>`,
      );
    }
  }
  return squares.join('');
}

function icon(key) {
  const shape = iconPaths[key]
    ? `<path d="${iconPaths[key]}" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/>`
    : gridIcon(key === 'large' ? 2 : 3);
  return `<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24">${shape}</svg>`;
}

function setupToolbar() {
  document.querySelectorAll('[data-icon]').forEach((element) => {
    element.insertAdjacentHTML('afterbegin', icon(element.dataset.icon));
  });
  const currentPage = isFanArt ? 'art.html' : 'index.html';
  document.querySelector(`nav a[href="${currentPage}"]`).setAttribute('aria-current', 'page');

  const searchLabel = isFanArt ? 'Search artists' : 'Search avatars';
  searchInput.placeholder = searchLabel + '...';
  searchInput.setAttribute('aria-label', searchLabel);
  searchInput.oninput = filterGallery;

  layoutButtons.forEach((button) => {
    button.onclick = () => {
      gallery.classList.toggle('compact', button.dataset.icon === 'small');
      for (const option of layoutButtons) {
        option.setAttribute('aria-pressed', option === button);
      }
    };
  });
}

function filterGallery() {
  const query = searchInput.value.trim().toLowerCase();
  let count = 0;
  for (const item of entries) {
    item.card.hidden = !item.name.toLowerCase().includes(query);
    if (!item.card.hidden) count++;
  }

  // Announce all result counts, but only show the empty state on screen.
  const status = document.querySelector('[role="status"]');
  status.className = count ? 'sr' : '';
  status.textContent = count ? count + ' results' : 'No matches. Try a different name.';
}

// Gallery cards and variant selection
function fileName(item) {
  const suffix = item.variantIndex === 0 ? '' : '_' + item.variants[item.variantIndex];
  return item.file + suffix + '.webp';
}

function renderSwatches(item, container) {
  container.replaceChildren();
  item.variants.forEach((color, index) => {
    const button = document.createElement('button');
    button.title = item.name + ' — ' + (color === 'alt' ? 'alternate' : color);
    button.setAttribute('aria-label', button.title);
    button.style.setProperty('--color', swatchColors[color]);
    button.onclick = () => selectVariant(item, index);
    container.append(button);
  });
}

// Update the existing buttons in place so keyboard focus stays on the chosen color.
function updateSwatches(item, container) {
  Array.from(container.children).forEach((button, index) => {
    button.setAttribute('aria-pressed', index === item.variantIndex);
  });
}

function selectVariant(item, index) {
  item.variantIndex = index;
  updateCard(item);
  if (dialog.open && activeItem === item) updatePreview();
}

function updateCard(item) {
  const image = item.card.querySelector('img');
  const variant = item.variants[item.variantIndex];
  const filename = fileName(item);
  image.src = (isFanArt ? 'art/' : 'thumbs/') + filename;
  // Both profile views use the same sprite and follow the selected variant.
  for (const profile of item.card.querySelectorAll('.profile')) {
    profile.src = 'profiles/' + filename;
  }
  image.alt = item.description + (variant ? ', ' + variant + ' variant' : '');
  updateSwatches(item, item.card.querySelector('.swatches'));
}

function renderCard(item, index) {
  const { card } = item;
  card.innerHTML = `
    <button class="picture">
      <img alt="">
      <span class="expand">${icon('expand')}</span>
    </button>
    <div class="caption">
      <h2></h2>
      <div class="swatches"></div>
    </div>`;

  const button = card.querySelector('.picture');
  if (!isFanArt) setupPoses(item, button);

  // Load the first two desktop rows immediately.
  if (index >= 8) {
    for (const image of button.querySelectorAll('img')) image.loading = 'lazy';
  }

  const heading = card.querySelector('h2');
  if (isFanArt) {
    const link = document.createElement('a');
    link.href = item.url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = item.name;
    link.insertAdjacentHTML('beforeend', icon('external'));
    heading.append(link);
  } else {
    heading.textContent = item.name;
  }

  button.setAttribute('aria-label', 'Expand ' + item.name + ' — ' + item.description);
  button.onclick = () => openPreview(item);
  renderSwatches(item, card.querySelector('.swatches'));
  updateCard(item);
  gallery.append(card);
}

// Expanded preview
function updatePreview() {
  previewImage.src = (isFanArt ? 'art/' : 'full/') + fileName(activeItem);
  previewImage.alt =
    activeItem.card.querySelector('img').alt +
    (isFanArt ? '' : ' — front, back and side views');
  dialog.querySelector('.source').href = previewImage.src;
  updateSwatches(activeItem, previewOptions);
}

function openPreview(item) {
  activeItem = item;
  dialog.querySelector('#name').textContent = item.name;
  renderSwatches(item, previewOptions);
  updatePreview();
  if (!dialog.open) dialog.showModal();
}

// Wrap at either end of the current search results.
function navigatePreview(direction) {
  const visible = entries.filter((item) => !item.card.hidden);
  const current = visible.indexOf(activeItem);
  const next = (current + direction + visible.length) % visible.length;
  openPreview(visible[next]);
}

function setupPreview() {
  dialog.querySelector('[data-icon="prev"]').onclick = () => navigatePreview(-1);
  dialog.querySelector('[data-icon="next"]').onclick = () => navigatePreview(1);
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.onclick = (event) => {
    if (event.target === dialog) dialog.close();
  };
  dialog.onkeydown = (event) => {
    if (event.key === 'ArrowLeft') navigatePreview(-1);
    if (event.key === 'ArrowRight') navigatePreview(1);
  };
}

// Avatar rotation. The order in the DOM is always front, side, back.
// The outer elements carry the motion so the inner sprite crops never change.
function setupPoses(item, button) {
  const front = button.querySelector('img');
  const frontPose = document.createElement('span');
  frontPose.className = 'pose';
  frontPose.append(front);
  button.prepend(frontPose);

  // Two source sheets face the opposite way. Reverse the orbit for those cards.
  const reversed = item.sideOnLeft;
  const side = reversed ? 'left' : 'right';
  const back = reversed ? 'right' : 'left';
  if (item.wide) button.classList.add('wide');
  for (const edge of [side, back]) {
    const pose = document.createElement('span');
    pose.className = 'pose';
    pose.innerHTML = `<img class="profile profile-${edge}" alt="">`;
    button.append(pose);
  }

  item.poses = button.querySelectorAll('.pose');
  item.positions = ['center', side, back];
  item.viewIndex = 0;
  item.poses.forEach((pose, index) => {
    pose.dataset.position = item.positions[index];
  });
}

// Separate the two nearest poses as they pass, then let the incoming pose
// settle in front. The third pose travels behind both at reduced scale.
function rotateView(item) {
  item.viewIndex = (item.viewIndex + 1) % 3;
  item.poses.forEach((pose, index) => {
    const from = pose.dataset.position;
    const to = item.positions[(index - item.viewIndex + 3) % 3];
    const start = getComputedStyle(pose);
    const firstFrame = { transform: start.transform, opacity: start.opacity };
    pose.dataset.position = to;
    if (reducedMotion.matches) return;

    const entering = to === 'center';
    const crossing = !entering && from !== 'center';
    const direction = (entering ? from : to) === 'left' ? -1 : 1;
    const middle = crossing
      ? { transform: 'scale(0.54)', opacity: 0.24 }
      : {
          transform: `perspective(800px) translateX(${direction * 26}%) rotateY(${direction * -24}deg) scale(0.86)`,
          opacity: 0.82,
        };

    // Change the stacking order while the poses are apart. The empty final
    // frame picks up the destination transform and opacity from the stylesheet.
    if (from === 'center') {
      firstFrame.zIndex = 3;
      middle.zIndex = 1;
    }
    pose.animate([firstFrame, middle, {}], {
      duration: 820,
      easing: 'cubic-bezier(0.42, 0, 0.2, 1)',
    });
  });
}

function canCycle(item, control) {
  return (
    control.getAttribute('aria-checked') === 'true' &&
    !document.hidden &&
    !dialog.open &&
    !item.card.hidden &&
    !item.card.matches(':hover, :focus-within')
  );
}

function cycleViews() {
  for (const [index, item] of entries.entries()) {
    if (!item.visible || !canCycle(item, viewSwitch)) continue;
    // Offset neighboring cards, leaving time to finish before colors change.
    setTimeout(() => {
      if (item.visible && canCycle(item, viewSwitch)) rotateView(item);
    }, (index % 6) * 160);
  }
}

function cycleVariants() {
  for (const item of entries) {
    if (item.variants.length && canCycle(item, cycleSwitch)) {
      selectVariant(item, (item.variantIndex + 1) % item.variants.length);
    }
  }
}

function setupCycling() {
  const observer = new IntersectionObserver((changes) => {
    for (const change of changes) {
      const item = entries.find((entry) => entry.card === change.target);
      item.visible = change.isIntersecting;
    }
  });
  entries.forEach((item) => observer.observe(item.card));

  // Reduced motion starts both effects off. Each can be enabled independently.
  for (const control of [cycleSwitch, viewSwitch]) {
    const reset = () => control.setAttribute('aria-checked', !reducedMotion.matches);
    reset();
    reducedMotion.addEventListener('change', reset);
    control.onclick = () => {
      control.setAttribute('aria-checked', control.getAttribute('aria-checked') !== 'true');
    };
  }

  setInterval(cycleVariants, CYCLE_INTERVAL_MS);
  setTimeout(() => {
    cycleViews();
    setInterval(cycleViews, CYCLE_INTERVAL_MS);
  }, CYCLE_INTERVAL_MS / 2);
}

setupToolbar();
entries.forEach(renderCard);
setupPreview();
if (isFanArt) cycleSwitch.remove();
else setupCycling();
