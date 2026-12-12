// 使用 Node 22+ 同步公开嵌入数据。失败时保留已有地址。
import { readFile, writeFile } from 'node:fs/promises';

const file = new URL('../site/index.html', import.meta.url);
const source = await readFile(file, 'utf8');
const articles = /<article class="entry"[^>]*>[\s\S]*?<\/article>/g;
const jobs = [...source.matchAll(articles)];
const changes = new Map();
async function worker() {
  for (const [article] of jobs) {
    const tag = article.split('>')[0];
    const id = article.match(/class="play primary" href="https:\/\/x\.com\/[^/]+\/status\/(\d+)/)?.[1];
    if (!id || tag.includes('data-unavailable') || (tag.includes('data-hls=') && !process.argv.includes('--refresh'))) continue;
    try {
      const token = ((Number(id) / 1e15) * Math.PI).toString(36).replace(/(0+|\.)/g, '');
      const res = await fetch('https://cdn.syndication.twimg.com/tweet-result?id=' + id + '&lang=en&token=' + token, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw Error(String(res.status));
      const {video} = await res.json();
      const url = video?.variants?.find(v => v.type === 'application/x-mpegURL')?.src;
      if (video?.mediaAvailability?.status !== 'available' || !/^https:\/\/video\.twimg\.com\/[\w/-]+\.m3u8(\?[\w=&%-]+)?$/.test(url)) throw Error('无可用 HLS');
      const playlist = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!playlist.ok) throw Error('播放列表 ' + playlist.status);
      const dimensions = new Set(Array.from((await playlist.text()).matchAll(/RESOLUTION=(\d+x\d+)/g), match => match[1]));
      if (!dimensions.size) throw Error('播放列表缺少分辨率');
      const extras = [];
      for (const {type, src} of video.variants) {
        if (type !== 'video/mp4') continue;
        const size = src.match(/^https:\/\/video\.twimg\.com\/[\w/-]+\/(\d+x\d+)\/[\w-]+\.mp4(?:\?[\w=&%-]+)?$/)?.[1];
        if (size && !dimensions.has(size)) extras.push(src);
      }
      const base = tag.replace(/ data-(?:hls|mp4)="[^"]*"/g, '');
      const attrs = ' data-hls="' + url + '"' + (extras.length ? ' data-mp4="' + extras.join(' ') + '"' : '');
      changes.set(article, base + attrs.replaceAll('&', '&amp;') + article.slice(tag.length));
    } catch (error) { console.warn(id, error.message, error.cause?.code || ''); }
  }
}
await Promise.all(Array.from({length: 4}, worker));
if (changes.size) {
  if (source !== await readFile(file, 'utf8')) throw Error('首页已变更，请重新运行');
  await writeFile(file, source.replace(articles, article => changes.get(article) ?? article));
}
console.log('取得 HLS 地址', changes.size);
