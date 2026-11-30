# Videos

主要收藏 AI 视频，也精选 X 上的爆款视频。部分 AI 作品提供可在浏览器中播放的交互演示或中文译版。

网站地址为 [videos.wangruofeng007.com](https://videos.wangruofeng007.com/)。

## 收录内容

条目清单只维护在首页 [`site/index.html`](site/index.html)，这里不重复列出。多数条目跳转到 X 等站外播放页，封面托管在 `site/assets/`。

站内托管的演示是《The Last Boring Slide》：由 Nikita（[@fluxxrider](https://x.com/fluxxrider)）创作，简体中文版由 @wangruofeng 翻译整理。两个版本是互相独立的单文件 HTML，位于 `site/watch/the-last-boring-slide/`。

- [观看简体中文版](https://videos.wangruofeng007.com/watch/the-last-boring-slide/zh/)
- [观看英文原版](https://videos.wangruofeng007.com/watch/the-last-boring-slide/en/)

## 本地预览与维护

运行 `python3 -m http.server 8000 --directory site`，然后打开 `http://localhost:8000`。演示页面需要支持 WebGL 2 的浏览器。

新增条目时，将 1280×720 的 WebP 封面放到 `site/assets/`，在 `site/index.html` 的 `.video-grid` 内复制一个 `article.entry`，用 `data-category` 指定主题分组，筛选按钮和结果数量会自动更新。`data-featured` 仅放在本期精选的一张卡片上。替换封面、类别、标题、简介、来源署名、收录日期和播放链接，并把该条目的 `nav` `aria-label` 改成不重复的名称。播放链接可以指向站外视频，也可以指向放在 `site/watch/<slug>/` 的演示。作品列表采用封面在上的卡片网格，随屏幕宽度显示两至四列。原作及其内嵌素材的权利归各权利人所有。

## 部署

Cloudflare Pages 项目 `videos` 连接 [wangruofeng/videos](https://github.com/wangruofeng/videos) 的 `main` 分支，框架预设选 None，构建命令留空，输出目录设为 `site`。推送 `main` 后自动部署，`site/` 之外的文件不会上线。

站点没有 `404.html`，Pages 会按单页应用处理：不存在的路径一律返回 200 和首页内容，核对线上路径时要看内容而不是状态码。Cloudflare 还会在 HTML 的 `</body>` 前注入一段脚本，所以线上 HTML 与仓库文件的哈希不一致。
