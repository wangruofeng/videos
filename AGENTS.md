# Videos

Videos 主要收藏 AI 视频，也精选 X 上的爆款视频。站点使用纯静态页面，线上地址 <https://videos.wangruofeng007.com/>。没有构建步骤、依赖和测试。

## 运行

`python3 -m http.server 8000 --directory site`，然后打开 <http://localhost:8000>。`site/watch/` 下的演示页需要支持 WebGL 2 的浏览器。

## 结构

- `site/index.html`：首页，所有条目都在 `.video-grid` 内，每个条目是一个 `article.entry`。
- `site/assets/`：封面（1280×720 WebP）、Logo、样式表，以及目录交互和主题切换脚本。
- `site/watch/<slug>/<lang>/index.html`：站内托管的单文件演示，各语言版本互相独立。
- Cloudflare Pages 只发布 `site/`。

## 约定

- 条目清单只在 `site/index.html` 维护，README 不列清单。
- 条目要写明出处：发布者、分享者和视频来源分别链接到原帖，译作另注翻译整理者。
- `site/watch/` 里的单个 HTML 有 4–5 MB，不要整篇读入，用 grep 定位。
- 新增条目的步骤和部署配置见 [README.md](README.md)。
