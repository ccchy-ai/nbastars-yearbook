# NBA 球星集锦 · 生涯年鉴

一个纯前端、零后端、零外部运行时依赖的 NBA 球星资料站：收录 54 位跨时代球星，提供卡片检索、个人生涯详情页、可翻页的 3D 电子年鉴，以及匿名球迷留言与分享。

## 页面

| 页面 | 文件 | 说明 |
| --- | --- | --- |
| 首页 | `index.html` | 数据总览、搜索入口、随机球星、时代分布 |
| 球星汇总 | `players.html` | 54 位球星卡片墙，支持搜索 / 位置 / 时代筛选 |
| 球员详情 | `player.html?id=<id>` | 生涯简介、荣誉、招牌动作、时间线、五段故事、图集、留言板 |
| 生涯年鉴 | `book.html` | 130 页翻页书（桌面双页 / 手机单页），按需渲染 |
| 关于 | `about.html` | 数据来源与项目说明 |

## 目录结构

```
.
├── index.html / players.html / player.html / book.html / about.html
├── assets/
│   ├── css/style.css, book.css
│   ├── js/data.js（54 位球员数据）、main.js、players.js、player.js、book.js、social.js
│   └── img/<id>.png（54 张球星图）
└── 文档：NBA球星集锦网站-制作说明.docx、NBA球星集锦网站-实验报告.docx
```

## 本地运行

直接用浏览器打开 `index.html` 即可；或启动一个静态服务器：

```bash
python -m http.server 8080
```

然后访问 `http://localhost:8080/`。

## 数据说明

- 球员数据集中在 `assets/js/data.js` 的 `window.NBA_PLAYERS`，54 位球员分属 `80s / 90s / 00s / 10s / 20s` 五个时代，共 162 条招牌动作、253 条时间线事件、270 段生涯故事。
- 评论数据保存在浏览器 `localStorage`（`nba_social_v1` / `nba_social_uid_v1`），纯匿名、无需登录，不经过服务器。
- 2.6GB 的本地视频素材未纳入仓库，`assets/video/` 已在 `.gitignore` 中排除；页面内的视频以 B 站外链播放为主。

## 技术特点

- 原生 HTML + CSS + JavaScript，无框架、无构建步骤。
- 手机端年鉴采用按需渲染：同一时刻仅保留当前纸页两侧的少量纸张节点，显著降低移动端内存与渲染压力。
- 图片加载失败自动重试并降级为球衣号码占位。

## 在线预览

https://nba-career-archive.app.workbuddy.host/?sharecode=6A4X2LXUTH
