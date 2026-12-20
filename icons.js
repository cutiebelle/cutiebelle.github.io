const iconPaths = {
  video: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm5 5 5 3-5 3Z',
  play: 'M6 3v18l14-9Z',
  calendar:
    'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM8 3v4m8-4v4M3 10h18',
  person: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0Z',
  palette: 'M12 3a9 9 0 1 0 0 18c4 0-2-6 4-6 8 0 6-12-4-12ZM7 12h.3M10 8h.3M15 8h.3M17 11h.3',
  external: 'M6 18 18 6M7 6h11v11',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  expand: 'M14 5h5v5m0-5-6 6M5 14v5h5m-5 0 6-6',
  close: 'M6 6l12 12M6 18 18 6',
  prev: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
};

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

function renderIcons(root) {
  root.querySelectorAll('[data-icon]').forEach((element) => {
    element.insertAdjacentHTML('afterbegin', icon(element.dataset.icon));
  });
}

renderIcons(document);
document.querySelectorAll('template').forEach((template) => renderIcons(template.content));
