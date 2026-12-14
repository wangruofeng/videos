const byId = id => document.getElementById(id);
const root = new URL('../', location.href);
const entries = [];
const scan = byId('scan');
const progress = byId('progress');
const search = byId('search');
const filter = byId('filter');

function add(parent, tag, text = '', style = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = style;
  parent.append(node);
  return node;
}

function url(raw) {
  if (!raw?.trim() || raw.startsWith('#')) return;
  try {
    const value = new URL(raw, root);
    if (value.protocol === 'https:' || value.origin === location.origin) return value;
  } catch { /* Malformed links are reported in the row. */ }
}

function parse(card, index) {
  const read = selector => card.querySelector(selector)?.textContent.trim();
  const { category, duration, unavailable, hls, mp4 } = card.dataset;
  const categories = [...new Set(category?.trim().split(/\s+/).filter(Boolean))];
  const title = read('h2');
  const author = read('dd');
  const date = card.querySelector('time')?.dateTime;
  const cover = url(card.querySelector('img')?.getAttribute('src'));
  const play = url(card.querySelector('.primary')?.getAttribute('href'));
  const local = play?.origin === location.origin;
  const demo = local && play.pathname.startsWith('/watch/');
  const video = local && play.pathname.endsWith('.mp4');
  const format = unavailable ? '播放受限' : demo ? '互动演示' : video ? '本地 MP4' : hls ? '远端 HLS' : '原站观看';
  const issues = [];
  if (!title) issues.push('缺标题');
  if (!read('.summary')) issues.push('缺简介');
  if (!read('.kind')) issues.push('缺类型');
  if (!categories.length) issues.push('缺分类');
  if (!cover || !card.querySelector('img')?.alt.trim()) issues.push('封面路径或描述缺失');
  if (!author || !url(card.querySelector('dd a')?.getAttribute('href'))) issues.push('缺有效署名链接');
  if (!/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0,10) !== date) issues.push('收录日期无效');
  if (!play || (local && !demo && !video)) issues.push('观看入口无效');
  const valid = /^\d+:[0-5]\d$/.test(duration);
  const seconds = valid ? duration.split(':').reduce((n,v) => n*60 + Number(v), 0) : 0;
  if (!seconds && (duration || video || hls)) issues.push('时长缺失或无效');
  const sources = [];
  for (const [type, raw, suffix] of [['HLS', hls, '.m3u8'], ['MP4', mp4, '.mp4']]) {
    if (raw === undefined) continue;
    const src = url(raw);
    if (src?.pathname.endsWith(suffix)) sources.push({ type, src });
    else issues.push(type + ' 地址无效');
  }
  if (video) sources.push({ type: 'MP4', src: play });
  return { index, title: title || '未命名', author, date, cover, play, categories, seconds,
    format, issues, unavailable, sources, checks: [], status: '' };
}

function chart(id, labels) {
  const counts = new Map();
  for (const label of labels) counts.set(label, (counts.get(label) || 0) + 1);
  for (const [label, count] of [...counts].sort((a,b) => b[1]-a[1])) {
    const line = add(byId(id), 'div', '', 'barline');
    add(line, 'span', label);
    add(add(line, 'span', '', 'track'), 'i').style.width = count / entries.length * 100 + '%';
    add(line, 'span', count);
  }
}

function flags(e) {
  return [e.issues.length && '目录异常', e.unavailable && '播放受限', e.status].filter(Boolean);
}

function tone(e) {
  if (e.issues.length || e.status === '资源异常') return 'bad';
  return e.unavailable || e.status === '待确认' ? 'warn' : 'good';
}

function render() {
  const rows = byId('rows');
  rows.replaceChildren();
  entries.forEach(e => {
    e.marker.className = tone(e);
    const states = flags(e);
    if (filter.value && !states.includes(filter.value)) return;
    const notes = [...e.issues, e.unavailable, ...e.checks].filter(Boolean);
    if (![e.title,e.author,...notes].join(' ').toLowerCase().includes(search.value.trim().toLowerCase())) return;
    const row = add(rows, 'div', '', 'row');
    row.tabIndex = -1;
    e.row = row;
    if (e.cover) {
      const img = add(row, 'img');
      img.alt = '';
      img.loading = 'lazy';
      img.src = e.cover.href;
    }
    const detail = add(row, 'div');
    if (e.play) {
      const link = add(detail, 'a', e.title + ' ↗');
      link.href = e.play.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    } else add(detail, 'span', e.title);
    add(detail, 'p', [e.author,e.date,e.format].filter(Boolean).join(' · '));
    if (notes.length) add(detail, 'p', notes.join(' / '), tone(e));
    const badge = add(row, 'b', '', tone(e));
    for (const state of states.length ? states : ['目录通过']) add(badge, 'div', state);
  });
  byId('count').textContent = rows.childElementCount + ' / ' + entries.length;
  if (!rows.childElementCount) add(rows, 'p', '没有匹配的条目');
}

async function load() {
  const response = await fetch(root, { cache: 'no-store' });
  if (!response.ok) throw Error(response.status);
  const template = document.createElement('template');
  template.innerHTML = await response.text();
  entries.push(...Array.from(template.content.querySelectorAll('.video-grid article.entry'), parse));
  const total = entries.length;
  if (!total) throw Error('未找到条目');
  for (const e of entries) {
    for (const [key,label] of [['title','标题'],['play','观看入口']]) {
      if (e[key] && entries.some(other => other !== e && String(other[key]) === String(e[key]))) {
        e.issues.push(label + '重复');
      }
    }
    e.marker = add(byId('strip'), 'button');
    e.marker.title = (e.index + 1) + ' · ' + e.title;
    e.marker.onclick = () => {
      filter.value = search.value = '';
      render();
      e.row.focus();
      e.row.scrollIntoView({ block: 'center' });
    };
  }
  const healthy = entries.filter(e => !flags(e).length).length;
  const minutes = Math.floor(entries.reduce((sum,e) => sum + e.seconds, 0)/60);
  for (const [name,value] of [['目录健康度', +(healthy/total*100).toFixed(1)+'%'], ['收录总数',total],
    ['已知总时长', Math.floor(minutes/60)+'h '+minutes%60+'m'], ['需处理条目',total-healthy]]) {
    const metric = add(byId('metrics'), 'div');
    add(metric, 'p', name);
    add(metric, 'strong', value);
  }
  chart('categories', entries.flatMap(e => e.categories));
  chart('formats', entries.map(e => e.format));
  const streams = entries.filter(e => e.format === '远端 HLS');
  byId('backup').textContent = '另有 MP4 地址的 HLS 条目占 ' +
    streams.filter(e => e.sources.some(s => s.type === 'MP4')).length + ' / ' + streams.length;
  render();
  byId('report').hidden = false;
  progress.textContent = '目录通过 ' + healthy + ' 条 · 资源尚未检测';
  scan.disabled = false;
}

async function check(e) {
  e.checks = [];
  let failed = false;
  const targets = [...e.sources];
  if (e.cover) targets.unshift({ type: '封面', src: e.cover });
  for (const { type, src } of targets) {
    try {
      const response = await fetch(src, { method: type === 'MP4' ? 'HEAD' : 'GET',
        signal: AbortSignal.timeout(8000), cache: 'no-store', credentials: 'omit' });
      let problem;
      if (!response.ok) {
        if (![404,410].includes(response.status)) throw Error('HTTP ' + response.status);
        problem = 'HTTP ' + response.status;
      } else if (type === '封面') {
        const blob = await response.blob();
        const image = await createImageBitmap(blob).catch(() => null);
        if (!image) problem = '无法解码';
        else {
          if (image.width !== 1280 || image.height !== 720) problem = image.width + '×' + image.height;
          image.close();
        }
      } else if (type === 'HLS') {
        const body = await response.text();
        if (!body.trimStart().startsWith('#EXTM3U') || !/^#EXT(-X-STREAM-INF|INF):/m.test(body)) problem = '清单格式异常';
      } else if (!response.headers.get('content-type')?.includes('video/mp4')) {
        throw Error('响应类型需核实');
      }
      if (problem) {
        failed = true;
        e.checks.push(type + ' ' + problem);
      }
    } catch (error) {
      e.checks.push(type + ' 待确认（' + (error.name === 'TypeError' ? '网络或跨域限制' : error.message) + '）');
    }
  }
  e.status = failed ? '资源异常' : e.checks.length || !targets.length ? '待确认' : '资源通过';
  if (!e.sources.length && e.cover) e.checks.push('仅检测封面');
}

scan.onclick = async () => {
  scan.disabled = true;
  let done = 0;
  const queue = entries.values();
  progress.textContent = '正在检测资源…';
  await Promise.all(Array.from({length: 5}, async () => {
    for (const e of queue) {
      await check(e);
      progress.textContent = '已检测 ' + (++done) + ' / ' + entries.length;
    }
  }));
  render();
  progress.textContent = ['资源通过','资源异常','待确认'].map(label =>
    label + ' ' + entries.filter(e => e.status === label).length).join(' · ');
  const coversOnly = entries.filter(e => e.cover && !e.sources.length).length;
  if (coversOnly) progress.textContent += '（其中 ' + coversOnly + ' 条仅检测封面）';
  scan.textContent = '重新检测';
  scan.disabled = false;
};
search.oninput = filter.onchange = render;
if (!document.documentElement.hidden) load().catch(error => { progress.textContent = '无法读取目录，请刷新重试。' + error.message; });
