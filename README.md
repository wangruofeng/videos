<p align="center">
  <a href="https://videos.wangruofeng007.com/"><img src="site/assets/logo.svg" width="64" alt="打开若风的视频收藏馆"></a>
</p>

<h1 align="center">Videos</h1>

<p align="center">若风的视频收藏馆，收录 AI 视频、X 上的热门作品和交互演示。</p>

<p align="center">
  <a href="https://videos.wangruofeng007.com/"><img alt="收录 53 部作品" src="https://img.shields.io/badge/作品-53-d2fc50?style=flat-square"></a>
  <a href="site/index.html"><img alt="7 个主题" src="https://img.shields.io/badge/主题-7-d2fc50?style=flat-square"></a>
  <a href="#部署"><img alt="Cloudflare Pages 部署" src="https://img.shields.io/badge/Cloudflare-Pages-f48120?style=flat-square"></a>
</p>

<p align="center">
  <strong><a href="https://videos.wangruofeng007.com/">在线浏览</a></strong> ·
  <a href="#交互演示">交互演示</a> ·
  <a href="#本地预览">本地预览</a> ·
  <a href="#收录与维护">收录与维护</a>
</p>

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <a href="https://videos.wangruofeng007.com/"><img src="docs/images/discover.webp" width="100%" alt="深色首页的本期精选轮播、主题筛选和作品网格"></a>
      <br><strong>发现作品</strong><br>
      按主题浏览，把喜欢的作品加入「稍后看」。
    </td>
    <td width="50%" align="center" valign="top">
      <a href="https://videos.wangruofeng007.com/"><img src="docs/images/search.webp" width="100%" alt="浅色列表视图中搜索“模拟”得到的作品和简介"></a>
      <br><strong>搜索与筛选</strong><br>
      搜索作者或关键词，在列表中阅读简介。
    </td>
  </tr>
</table>

## 观看视频

点击封面或时长即可在站内播放。想看更清晰的画面，点播放器底部的齿轮，选择该视频提供的分辨率。默认的「自动」会根据网络调整清晰度，括号内显示当前档位。部分作品还可以手动切到 **4K**。

| 快捷键 | 操作 |
| --- | --- |
| <kbd>/</kbd> | 聚焦搜索框 |
| <kbd>←</kbd> / <kbd>→</kbd> | 在详情中切换当前结果里的作品 |
| <kbd>Esc</kbd> | 退出搜索或关闭详情 |

「稍后看」、清晰度、视图和主题偏好只保存在当前浏览器。打开另一部视频时，如果没有上次选择的档位，播放器会使用自动模式。

<details>
<summary>播放失败或找不到清晰度选项？</summary>

如果浏览器阻止自动播放，点击播放键即可。加载失败时，可点击右上角的重新加载按钮，或选择「在 X 打开」查看原帖。原帖失效或限制嵌入时，本站不会自动跳转。

- 点击播放后才加载 [HLS.js](site/assets/hls.min.js)。自动模式使用 HLS，手动模式还可选择 X 提供的额外 MP4 档位。分辨率按画面短边标注，切换时可能短暂缓冲。MP4 加载失败时退回 HLS 自动模式。
- 缺少播放地址、浏览器不支持、启动超时或发生致命错误时，本站回退到 X 官方嵌入播放器，清晰度由 X 控制。
- 在仅支持系统视频全屏的设备上，请退出全屏后再打开清晰度菜单。

</details>

## 交互演示

**《最后一张无聊的幻灯片》**（The Last Boring Slide）用纸船、多米诺骨牌和一束偏离目标的激光，讲述 AI 参与研发下一代 AI 时的加速与对齐问题。原作由 [Nikita](https://x.com/fluxxrider) 创作，简体中文版由 [@wangruofeng](https://github.com/wangruofeng) 翻译整理。

[打开简体中文版](https://videos.wangruofeng007.com/watch/the-last-boring-slide/zh/) · [打开英文原版](https://videos.wangruofeng007.com/watch/the-last-boring-slide/en/)

使用支持 WebGL 2 的浏览器打开，按 <kbd>A</kbd> 自动播放，也可以用方向键逐页观看。

## 本地预览

在仓库根目录运行以下命令，打开 [localhost:8000](http://localhost:8000/) 即可预览。静态站点无需安装 npm 依赖或构建。播放 X 视频需要联网。

```sh
python3 -m http.server 8000 --directory site
```

## 收录与维护

1. 将 1280 × 720 的 WebP 封面放入 [`site/assets/`](site/assets/)。
2. 在 [`site/index.html`](site/index.html) 的 `.video-grid` 中按收录日期从新到旧插入 `article.entry`。作品清单只在这里维护。
3. 新增 X 视频后，用 Node.js 22 或更高版本运行 [同步脚本](scripts/sync-hls.mjs)，检查首页差异并预览播放效果。

```sh
# 补齐尚未配置 HLS 的条目
node scripts/sync-hls.mjs

# 已有地址失效时，刷新全部可播放条目
node scripts/sync-hls.mjs --refresh
```

脚本读取 X 公开嵌入数据，写入 `data-hls`，并将播放列表之外的 MP4 地址写入 `data-mp4`。它会跳过标记为不可播放的条目，获取失败时保留旧地址。X 的接口可能变化，部署时无需运行脚本。

<details>
<summary>条目字段与署名规则</summary>

填写封面替代文本、类型、标题、简介、收录日期、播放链接及唯一的 `nav` 无障碍名称。发布者、分享者和视频来源分别链接到对应原帖，译作另注翻译整理者。

站内 MP4 放在 `site/media/`，主链接直接指向视频，出处中的第一个链接指向原项目。

X 视频的主链接使用 `https://x.com/作者/status/帖子ID`。播放器从中提取帖子 ID，「稍后看」也用主链接识别作品。

| 属性 | 用法 |
| --- | --- |
| `data-category` | 多个主题用空格分隔，如 `模型评测 游戏与模拟`。任务实测、能力演示和模型对比保留原主题并加「模型评测」，仅发布模型消息的作品不加。 |
| `data-duration` | 已核实的时长，如 `2:03`。 |
| `data-ratio` | 默认画幅为 16:9，竖屏可填 `9/16`。 |
| `data-unavailable` | 确认无法嵌入时填写简短原因，并保留出处。 |
| `data-featured` | 从 `1` 开始标注精选顺序，建议选 5 部。 |
| `data-subtitled` | 封面左下角有字幕时，让精选区文字淡出，避免重叠。 |

</details>

## 部署

Cloudflare Pages 项目 `videos` 跟踪本仓库的 `main` 分支，推送后自动部署。框架预设选 `None`，构建命令留空，发布目录为 [`site/`](site/)。[双语演示](site/watch/the-last-boring-slide/) 各自使用独立的单文件 HTML。

<details>
<summary>线上核验与视频请求</summary>

站点没有 `404.html`，不存在的路径也可能返回状态码 200 和首页。核验时请检查页面内容。Cloudflare 可能在 `</body>` 前注入脚本，线上 HTML 与仓库文件的哈希可能不同。

X 视频由 X CDN 直接传输。为避免带外站来源的请求被拒绝，首页使用 `no-referrer`。首页的其他请求和外链也不会发送来源页地址。

</details>

## 署名与许可

原作及其内嵌素材的权利归各权利人所有。站点使用 [HLS.js 1.7.5](https://github.com/video-dev/hls.js/releases/tag/v1.7.5)（[许可证](site/assets/hls-LICENSE.txt)）和 Geist 拉丁字体（[SIL 开源字体许可证](site/assets/geist-LICENSE.txt)）。
