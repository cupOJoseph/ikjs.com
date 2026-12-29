const source = 'https://raw.githubusercontent.com/cupOJoseph/my-reading-list/main/README.md';
const covers = [
  ['Dune by Frank Herbert', 'covers/dune.jpg'],
  ['The Happy City by Charles Montgomery', 'covers/happy-city.jpg'],
  ['Walden by Henry David Thoreau', 'covers/walden.jpg'],
  ['Money:', 'covers/money.jpg'],
];

function clean(text) {
  return text.replace(/\u00ad/g, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
}

function parse(markdown) {
  const favorites = [];
  const years = new Map();
  let section = '';
  let year = '';
  for (const raw of markdown.split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith('## ')) {
      section = line.slice(3).toLowerCase();
      year = '';
    } else if (/^### \d{4}$/.test(line) && section === 'finished reading') {
      year = line.slice(4);
      years.set(year, []);
    } else if (line.startsWith('- ')) {
      const entry = line.slice(2);
      if (section.startsWith('my top recomendations') || section.startsWith('my top recommendations')) {
        const match = entry.match(/^\*\*(.+?)\*\*\s*(.*)$/);
        if (match) favorites.push({ title: clean(match[1]), note: clean(match[2]) });
      } else if (section === 'finished reading' && year) {
        years.get(year).push(clean(entry));
      }
    }
  }
  return { favorites, years };
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function render({ favorites, years }, fromFallback) {
  const favoriteGrid = document.querySelector('#favorites');
  const yearNav = document.querySelector('#year-nav');
  const yearList = document.querySelector('#year-list');
  favoriteGrid.replaceChildren();
  yearNav.replaceChildren();
  yearList.replaceChildren();

  for (const favorite of favorites) {
    const card = element('article', 'favorite');
    const cover = covers.find(([name]) => favorite.title.startsWith(name));
    if (cover) {
      const image = element('img');
      image.src = cover[1];
      image.alt = `${favorite.title} cover`;
      card.append(image);
    }
    const words = element('div', 'favorite-words');
    words.append(element('h3', '', favorite.title), element('p', '', favorite.note));
    card.append(words);
    favoriteGrid.append(card);
  }

  for (const [year, books] of years) {
    const jump = element('a', '', year);
    jump.href = `#year-${year}`;
    yearNav.append(jump);
    const section = element('section', 'year');
    section.id = `year-${year}`;
    const heading = element('div', 'year-heading');
    heading.append(element('h3', '', year), element('span', '', `${books.length} ${books.length === 1 ? 'book' : 'books'}`));
    const list = element('ol');
    for (const book of books) list.append(element('li', '', book));
    section.append(heading, list);
    yearList.append(section);
  }
  const count = [...years.values()].reduce((sum, books) => sum + books.length, 0);
  document.querySelector('#status').textContent = `${count} books across ${years.size} years · ${fromFallback ? 'Showing the saved copy' : 'Updated from GitHub'}`;
}

async function load() {
  let response;
  let fromFallback = false;
  try {
    response = await fetch(source, { cache: 'no-store' });
    if (!response.ok) throw new Error('GitHub unavailable');
  } catch {
    fromFallback = true;
    response = await fetch('reading-list.md');
    if (!response.ok) throw new Error('Reading list unavailable');
  }
  const list = parse(await response.text());
  if (!list.years.size) throw new Error('Reading list has no years');
  render(list, fromFallback);
}

load().catch(() => {
  document.querySelector('#status').textContent = 'The reading list could not be loaded. Please try again later.';
});
