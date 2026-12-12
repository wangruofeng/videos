# Videos

主要收藏 AI 视频，也精选 X 上的爆款视频。部分 AI 作品提供可在浏览器中播放的交互演示或中文译版。

网站地址为 [videos.wangruofeng007.com](https://videos.wangruofeng007.com/)。

## 收录内容

条目清单只维护在首页 [`site/index.html`](site/index.html)，这里不重复列出。封面托管在 `site/assets/`。查看精选作品详情时，弹窗展示本地封面，点击播放后才加载 X 官方播放器。视频仍由 X 提供，播放取决于访问权限和网络。若原帖失效或限制嵌入，本站不会自动跳转到 X。

站内托管的演示是《The Last Boring Slide》：由 Nikita（[@fluxxrider](https://x.com/fluxxrider)）创作，简体中文版由 @wangruofeng 翻译整理。两个版本是互相独立的单文件 HTML，位于 `site/watch/the-last-boring-slide/`。

- [观看简体中文版](https://videos.wangruofeng007.com/watch/the-last-boring-slide/zh/)
- [观看英文原版](https://videos.wangruofeng007.com/watch/the-last-boring-slide/en/)

## 本地预览与维护

运行 `python3 -m http.server 8000 --directory site`，然后打开 `http://localhost:8000`。演示页面需要支持 WebGL 2 的浏览器。

首页支持搜索、分类、排序、网格和列表视图。点击 X 视频封面或时长按钮即可在站内观看。如果浏览器禁止自动播放，点击播放器里的播放键。右上角可以重新加载播放器，或点击「在 X 打开」另开原帖。按 `/` 聚焦搜索框，按 `Esc` 退出搜索或关闭详情。在详情里可以用方向键切换当前结果中的作品。稍后看、视图和主题偏好仅保存在当前浏览器。

新增作品时，在 `site/assets/` 放入 1280×720 的 WebP 封面，然后在首页 `.video-grid` 内按收录日期从新到旧插入 `article.entry`。

- 填写封面与替代文本、类型、标题、简介、来源署名、收录日期、播放链接和唯一的 `nav` 无障碍名称。X 视频的主链接使用 `https://x.com/作者/status/帖子ID`，播放器自动提取帖子 ID。主链接也用于识别稍后看中的作品。
- `data-category` 指定一个或多个空格分隔的分类，例如 `data-category="模型评测 游戏与模拟"`。模型评测收录具体任务的实测、能力演示和模型对比，保留作品原有主题。仅介绍模型发布消息或提到制作工具的作品不加此分类。
- 已核实时长的作品可填 `data-duration="2:03"`。默认画幅为 16:9，其他比例可填 `data-ratio="9/16"`。已确认无法嵌入的作品用 `data-unavailable` 记录简短原因，保留出处。
- 精选作品用 `data-featured="1"` 等数字指定顺序，建议选 5 部。封面左下角带字幕时，可加 `data-subtitled` 使精选区的字幕淡出，避免叠字。

原作及其内嵌素材的权利归各权利人所有。首页使用的 Geist 拉丁字体随附 [SIL 开源字体许可证](site/assets/geist-LICENSE.txt)。

## 部署

Cloudflare Pages 项目 `videos` 连接 [wangruofeng/videos](https://github.com/wangruofeng/videos) 的 `main` 分支，框架预设选 None，构建命令留空，输出目录设为 `site`。推送 `main` 后自动部署，`site/` 之外的文件不会上线。

站点没有 `404.html`，Pages 会按单页应用处理：不存在的路径一律返回 200 和首页内容，核对线上路径时要看内容而不是状态码。Cloudflare 还会在 HTML 的 `</body>` 前注入一段脚本，所以线上 HTML 与仓库文件的哈希不一致。
