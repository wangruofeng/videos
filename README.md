# AI 视频收藏

收录 AI 主题视频和可在浏览器播放的交互演示。

网站地址为 [ai-videos.wangruofeng007.com](https://ai-videos.wangruofeng007.com/)。

## 已收录

《The Last Boring Slide》由 Nikita（[@fluxxrider](https://x.com/fluxxrider)）创作，简体中文版由 @wangruofeng 翻译整理。两个版本的独立 HTML 位于 `site/watch/the-last-boring-slide/`。

- [观看简体中文版](https://ai-videos.wangruofeng007.com/watch/the-last-boring-slide/zh/)
- [观看英文原版](https://ai-videos.wangruofeng007.com/watch/the-last-boring-slide/en/)

## 本地预览与维护

运行 `python3 -m http.server 8000 --directory site`，然后打开 `http://localhost:8000`。演示页面需要支持 WebGL 2 的浏览器。

新增项目时，将封面放到 `site/assets/`，将演示放到 `site/watch/<slug>/` 或使用外部播放链接，并在 `site/index.html` 的 `.video-grid` 内复制一个 `article.entry`，替换 16:9 封面、标题、简介、来源署名、收录日期和播放链接。卡片按页面宽度自动分为一到三列。原作及其内嵌素材的权利归各权利人所有。

Cloudflare Pages 使用 `main` 分支，框架预设选 None，构建命令留空，输出目录设为 `site`。
