const entries = [...document.querySelectorAll('.entry')].map(card => ({
  card,
  category: card.dataset.category || '其他',
  text: card.textContent.toLocaleLowerCase()
}));
const featured = document.querySelector('[data-featured]');
if (featured) {
  const hero = document.querySelector('.feature');
  const image = featured.querySelector('img').cloneNode();
  image.alt = '';
  const info = document.createElement('div');
  const label = document.createElement('p');
  label.className = 'feature-label';
  label.textContent = '本期精选  /  ' + featured.querySelector('.kind').textContent;
  const title = document.createElement('strong');
  title.textContent = featured.querySelector('h2').textContent;
  const link = featured.querySelector('.primary').cloneNode(true);
  info.append(label, title, featured.querySelector('.summary').cloneNode(true), link);
  hero.append(image, info);
  hero.hidden = false;
}

const input = document.querySelector('.search input');
const filters = document.querySelector('.filters');
const empty = document.querySelector('.empty');
let selected = '';
function update() {
  const query = input.value.trim().toLocaleLowerCase();
  let count = 0;
  for (const {card, category, text} of entries) {
    card.hidden = Boolean(selected && selected !== category) || !(text + category).includes(query);
    if (!card.hidden) count++;
  }
  for (const button of filters.children) {
    button.setAttribute('aria-pressed', String(button.value === selected));
  }
  document.querySelector('output').textContent = count + ' 部作品';
  empty.hidden = count !== 0;
}
for (const category of ['', ...new Set(entries.map(entry => entry.category))]) {
  const button = document.createElement('button');
  button.type = 'button';
  button.value = category;
  button.textContent = category || '全部';
  button.addEventListener('click', () => { selected = category; update(); });
  filters.append(button);
}
input.addEventListener('input', update);
empty.querySelector('button').addEventListener('click', () => {
  selected = '';
  input.value = '';
  update();
  input.focus();
});
update();
document.querySelector('.toolbar').hidden = false;
input.parentElement.hidden = false;
