const grid = document.querySelector('.video-grid');
const feature = document.querySelector('.feature');
const toolbar = document.querySelector('.toolbar');
const filters = toolbar.querySelector('.filters');
const sort = toolbar.querySelector('select');
const context = document.querySelector('.context');
const empty = document.querySelector('.empty');
const pages = document.querySelector('.pages');
const discover = pages.querySelector('#discover');
const later = pages.querySelector('#later');
const search = document.querySelector('.search');
const input = search.querySelector('input');
const clear = search.querySelector('#clear');
const openSearch = document.querySelector('#search-open');
const dialog = document.querySelector('dialog');
const detailBody = dialog.querySelector('.detail-body');
const notice = document.querySelector('.notice');

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  use.setAttribute('href', '#i-' + name);
  svg.append(use);
  return svg;
}

function element(tag, className, text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

function store(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch { return false; }
}

const savedKeys = read('videos-later', []);
const entries = [...grid.querySelectorAll('.entry')].map(card => {
  const categories = (card.dataset.category || '其他').trim().split(/\s+/);
  const play = card.querySelector('.primary');
  const author = card.querySelector('dd').textContent.split(' · ')[0];
  return {
    card, categories, play, author,
    postId: play.hostname === 'x.com' && play.pathname.match(/\/status\/(\d+)/)?.[1],
    unavailable: card.dataset.unavailable,
    key: play.getAttribute('href'),
    title: card.querySelector('h2').textContent,
    kind: card.querySelector('.kind').textContent,
    date: card.querySelector('time').dateTime,
    text: [card.textContent, ...categories].join(' ').toLowerCase()
  };
});
const saved = new Set(entries.map(entry => entry.key)
  .filter(key => Array.isArray(savedKeys) && savedKeys.includes(key)));
const picks = entries.filter(({card}) => card.hasAttribute('data-featured'))
  .sort((a, b) => a.card.dataset.featured - b.card.dataset.featured);
let selected = '';
let savedOnly = false;
let visible = [];
let order = [...entries];
let currentPick = 0;
let messageTimer;

function announce(message) {
  clearTimeout(messageTimer);
  notice.textContent = message;
  messageTimer = setTimeout(() => { notice.textContent = ''; }, 1900);
}

function updateSave(button, entry) {
  const active = saved.has(entry.key);
  button.setAttribute('aria-pressed', String(active));
  button.title = active ? '从稍后看移除' : '加入稍后看';
  button.setAttribute('aria-label', button.title + '：' + entry.title);
}

function saveButton(entry) {
  const button = element('button', 'save');
  button.append(icon('save'));
  updateSave(button, entry);
  button.addEventListener('click', () => {
    const removing = saved.has(entry.key);
    if (removing) saved.delete(entry.key);
    else saved.add(entry.key);
    const stored = store('videos-later', [...saved]);
    updateSave(entry.card.querySelector('.save'), entry);
    if (entry === picks[currentPick]) updateSave(feature.querySelector('.save'), entry);
    updateSave(button, entry);
    update();
    const message = removing ? '已从稍后看移除' : '已加入稍后看';
    if (!dialog.open) announce(stored ? message : message + '，仅本次访问生效');
    if (savedOnly && removing) {
      if (dialog.open) dialog.close();
      if (entry.card.hidden) later.focus({preventScroll: true});
    }
  });
  return button;
}

// 保留文章中的原始简介、署名和链接，详情与精选都从同一条目生成。
function playMark() {
  const mark = element('span', 'play-mark');
  mark.append(icon('play'));
  return mark;
}

function watchControl(entry, compact = false) {
  const control = entry.postId ? element('button', '') : entry.play.cloneNode(false);
  control.className = compact ? 'quick-play' : 'play primary';
  let label = entry.play.textContent;
  if (entry.postId) {
    label = entry.unavailable ? '暂不可播' : '立即播放';
    control.setAttribute('aria-haspopup', 'dialog');
    control.onclick = () => showDetails(entry, compact ? visible : picks, true);
  }
  control.title = label + '：' + entry.title;
  control.setAttribute('aria-label', control.title);
  const shortLabel = entry.play.hreflang === 'zh-CN' ? '中文版' : label;
  control.append(icon(entry.unavailable ? 'info' : 'play'), compact ? entry.card.dataset.duration || shortLabel : label);
  return control;
}

for (const entry of entries) {
  const {card, title, kind, author} = entry;
  const heading = card.querySelector('h2');
  for (const link of card.querySelectorAll('a')) {
    if (link.origin !== location.origin) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
  }
  const trigger = element('button', 'open-detail', title);
  trigger.setAttribute('aria-haspopup', 'dialog');
  if (entry.postId && !entry.unavailable) {
    trigger.title = '站内播放';
    card.append(playMark());
  }
  trigger.addEventListener('click', () => showDetails(entry, visible, true));
  heading.replaceChildren(trigger);
  const meta = element('p', 'byline');
  meta.append(element('span', '', author), element('span', '', kind));
  heading.after(meta, saveButton(entry));
  card.append(watchControl(entry, true));
}
grid.classList.add('enhanced');
document.querySelector('footer a').before(document.querySelector('.site-links').cloneNode(true));

let collection;
let detailIndex;
const [previous, next, closeDetail] = dialog.querySelectorAll('.dialog-bar button');
const playerActions = dialog.querySelector('.player-actions');

// 仅在弹窗中创建官方播放器。切换或关闭时销毁 iframe，停止音频和后续媒体请求。
function createPlayer(entry, autoplay) {
  const stage = element('div', 'player');
  const [width, height] = (entry.card.dataset.ratio || '16/9').split('/').map(Number);
  stage.style.setProperty('--ratio', width / height);
  dialog.classList.toggle('portrait', width < height);
  function load() {
    retry.hidden = false;
    const frame = element('iframe', '');
    frame.title = entry.title + ' · X 视频播放器';
    frame.allow = 'fullscreen; picture-in-picture; autoplay';
    frame.allowFullscreen = true;
    frame.src = 'https://twitter.com/i/videos/tweet/' + entry.postId + '?autoplay=1';
    const loading = element('p', 'loading', '正在加载视频…');
    frame.onload = () => loading.remove();
    stage.replaceChildren(loading, frame);
  }
  const retry = element('button', 'reload');
  retry.title = '重新加载播放器';
  retry.setAttribute('aria-label', retry.title);
  retry.append(icon('reload'));
  retry.onclick = load;
  retry.hidden = !autoplay;
  playerActions.append(retry);
  if (autoplay) {
    load();
  } else {
    const cover = element('button', 'player-cover');
    cover.setAttribute('aria-label', '播放：' + entry.title);
    const poster = entry.card.querySelector('img').cloneNode();
    poster.alt = '';
    cover.append(poster, playMark());
    cover.onclick = load;
    stage.append(cover);
  }
  return stage;
}

function showDetails(entry, items, autoplay = false) {
  collection = items;
  detailIndex = collection.indexOf(entry);
  previous.hidden = next.hidden = items.length < 2;
  const info = entry.card.querySelector('.details').cloneNode(true);
  const heading = element('h2', '', entry.title);
  heading.id = 'detail-title';
  info.querySelector('h2').replaceWith(heading);
  info.querySelector('.byline').remove();
  info.querySelector('.save').remove();
  info.querySelector('details').replaceWith(info.querySelector('dl'));
  playerActions.replaceChildren();
  dialog.classList.remove('portrait');
  const playable = Boolean(entry.postId && !entry.unavailable);
  dialog.classList.toggle('cinema', playable);
  let media = entry.card.querySelector('img').cloneNode();
  const nav = info.querySelector('nav');
  const primary = nav.querySelector('.primary');
  if (entry.postId) {
    if (playable) media = createPlayer(entry, autoplay);
    else info.prepend(element('p', 'unavailable', entry.unavailable));
    primary.className = 'external';
    primary.replaceChildren('在 X 打开', icon('external'));
    playerActions.append(primary);
    if (!nav.childElementCount) nav.remove();
  } else {
    primary.prepend(icon('play'));
  }
  playerActions.append(saveButton(entry));
  detailBody.replaceChildren(media, info);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function stepDetail(delta) {
  showDetails(collection[(detailIndex + delta + collection.length) % collection.length], collection, true);
}
previous.onclick = () => stepDetail(-1);
next.onclick = () => stepDetail(1);
closeDetail.onclick = () => dialog.close();
dialog.addEventListener('close', () => {
  if (dialog.open) return;
  detailBody.replaceChildren();
  playerActions.replaceChildren();
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') stepDetail(-1);
  if (event.key === 'ArrowRight') stepDetail(1);
});

// 所有精选文案共用网格行，让浏览器按当前宽度为最高的标题和简介预留空间。
const backdrop = feature.querySelector('.backdrop');
const spotlight = feature.querySelector('.spotlight');
const stills = feature.querySelector('.stills');
const actions = element('div', 'actions');
const slides = picks.map(({card, title, kind}, index) => {
  const image = card.querySelector('img').cloneNode();
  image.alt = '';
  const button = element('button', 'still');
  button.title = title;
  button.setAttribute('aria-label', '精选：' + title);
  button.append(image.cloneNode());
  button.onclick = () => showPick(index);
  stills.append(button);

  if (index === 0) image.fetchPriority = 'high';
  if (card.hasAttribute('data-subtitled')) image.classList.add('subtitled');
  backdrop.append(image);

  const copy = element('div', 'pick-copy');
  const label = element('div', 'feature-label');
  const award = element('span', 'award');
  award.append(icon('laurel'), '本期精选', icon('laurel'));
  label.append(award, kind);
  const heading = element('h2', title.length > 8 ? 'long' : '', title);
  if (card.querySelector('h2').lang === 'en') heading.lang = 'en';
  copy.append(label, heading, card.querySelector('.summary').cloneNode(true));
  spotlight.append(copy);
  return {image, copy, button};
});
spotlight.append(actions);

function showPick(index) {
  currentPick = (index + picks.length) % picks.length;
  const entry = picks[currentPick];
  slides.forEach(({image, copy, button}, i) => {
    const active = i === currentPick;
    image.classList.toggle('active', active);
    copy.setAttribute('aria-hidden', String(!active));
    button.setAttribute('aria-pressed', String(active));
  });
  const info = element('button', 'info');
  info.title = '作品详情';
  info.setAttribute('aria-label', info.title);
  info.append(icon('info'));
  info.onclick = () => showDetails(entry, picks);
  actions.replaceChildren(watchControl(entry), saveButton(entry), info);
}
if (picks.length) {
  showPick(0);
  stills.parentElement.hidden = picks.length < 2;
  stills.previousElementSibling.onclick = () => showPick(currentPick - 1);
  stills.nextElementSibling.onclick = () => showPick(currentPick + 1);
  stills.parentElement.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    showPick(currentPick + (event.key === 'ArrowLeft' ? -1 : 1));
    stills.children[currentPick].focus({preventScroll: true});
  });
  let start;
  feature.addEventListener('touchstart', e => { start = e.touches[0]; }, {passive: true});
  feature.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(48, 2 * Math.abs(dy))) showPick(currentPick + (dx < 0 ? 1 : -1));
  });
}

function update() {
  const query = input.value.trim().toLowerCase();
  const library = order.filter(entry => !savedOnly || saved.has(entry.key));
  visible = library.filter(entry => (!selected || entry.categories.includes(selected)) && entry.text.includes(query));
  const matches = new Set(visible);
  for (const entry of entries) entry.card.hidden = !matches.has(entry);
  for (const button of filters.children) {
    const active = button.value === selected;
    button.setAttribute('aria-pressed', String(active));
    button.querySelector('span').textContent = active ? visible.length : '';
  }
  const count = later.querySelector('span');
  count.textContent = saved.size;
  count.hidden = !saved.size;
  later.setAttribute('aria-pressed', savedOnly);
  discover.setAttribute('aria-pressed', !savedOnly);
  feature.hidden = !picks.length || savedOnly || !!query;
  document.body.classList.toggle('with-feature', !feature.hidden);
  context.hidden = !savedOnly && !query;
  context.querySelector('h2').textContent = savedOnly ? '稍后看' : '搜索结果';
  context.querySelector('p').textContent = savedOnly ? '保存在当前浏览器中' : '';
  clear.hidden = !input.value;
  search.querySelector('kbd').hidden = !clear.hidden;
  openSearch.classList.toggle('active', !!query);
  toolbar.querySelector('output').textContent = visible.length + ' 部作品';
  empty.hidden = !!visible.length;
  empty.querySelector('p').textContent = savedOnly && !library.length
    ? '还没有收藏，点击作品旁的书签即可加入稍后看。' : '没有找到匹配的作品';
}

function resetPage(showSaved) {
  savedOnly = showSaved;
  selected = input.value = '';
  search.classList.remove('expanded');
  filters.scrollLeft = 0;
  update();
  window.scrollTo(0, 0);
}
later.onclick = () => resetPage(true);
discover.onclick = empty.querySelector('button').onclick = () => resetPage(false);

function alignToolbar() {
  const top = toolbar.getBoundingClientRect().top;
  if (top <= document.querySelector('.masthead').offsetHeight + 1) {
    grid.scrollIntoView({block: 'start'});
  }
}
for (const category of ['', ...new Set(entries.flatMap(entry => entry.categories))]) {
  const button = element('button', '', category || '全部');
  button.value = category;
  button.append(element('span', 'count'));
  button.addEventListener('click', () => {
    selected = category;
    update();
    filters.scrollTo({left: button.offsetLeft - (filters.clientWidth - button.offsetWidth) / 2});
    alignToolbar();
  });
  filters.append(button);
}
sort.onchange = () => {
  order = [...entries];
  if (sort.value === 'shuffle') {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  } else {
    const direction = sort.value === 'newest' ? -1 : 1;
    order.sort((a, b) => direction * a.date.localeCompare(b.date));
  }
  grid.append(...order.map(entry => entry.card));
  update();
  alignToolbar();
};
const views = toolbar.querySelectorAll('[data-view]');
function setView(view) {
  grid.classList.toggle('list', view === 'list');
  for (const button of views) button.setAttribute('aria-pressed', button.dataset.view === view);
}
for (const button of views) {
  button.onclick = () => {
    setView(button.dataset.view);
    store('videos-view', button.dataset.view);
    alignToolbar();
  };
}

function applySearch() {
  update();
  window.scrollTo(0, 0);
}
function focusSearch() {
  search.classList.add('expanded');
  input.focus();
}
input.oninput = applySearch;
input.onkeydown = event => {
  if (event.key === 'Enter' && !event.isComposing) input.blur();
};
openSearch.onclick = focusSearch;
clear.onclick = () => {
  input.value = '';
  input.focus();
  applySearch();
};
function dismissSearch() {
  input.blur();
  search.classList.remove('expanded');
  if (input.value) {
    input.value = '';
    applySearch();
  }
}
search.querySelector('#cancel').onclick = dismissSearch;
document.addEventListener('keydown', event => {
  if (dialog.open || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === '/' && event.target !== input) {
    event.preventDefault();
    focusSearch();
  }
  if (event.key === 'Escape' && (input.value || search.classList.contains('expanded') || event.target === input)) {
    dismissSearch();
  }
});

function updateHeader() {
  document.body.classList.toggle('scrolled', window.scrollY > 24);
}
window.addEventListener('scroll', updateHeader, {passive: true});
updateHeader();
setView(read('videos-view', 'grid') === 'list' ? 'list' : 'grid');
pages.hidden = toolbar.hidden = openSearch.hidden = search.hidden = false;
update();
