# ⛷ 滑雪日历（多人共享排班）

一个单页日历：每天分 **上午 / 下午 / 夜场**，谁在框里填名字就报名，**只加不覆盖**。
浅蓝 + 白 + 紫配色，手机打开自动变竖排列表。

**只用 GitHub，不依赖任何人自己的电脑** —— 页面在 GitHub Pages 上跑，数据存在你自己仓库的 Issue 里。
照着 **[GITHUB.md](GITHUB.md)** 做，20 分钟拿到一条永久网址。

## 三种运行方式（页面自动判断）

| 方式 | 数据存哪 | 右上角显示 |
| --- | --- | --- |
| **GitHub（推荐）** | 仓库 Issue 的评论，每月一个 issue | `GitHub · 已同步` |
| **Supabase**（可选） | Supabase 云数据库 | `Supabase · 已同步` |
| **局域网** | 本机 `data.json` | `局域网 · 已同步` |
| **本地预览**（双击 html） | 只有浏览器缓存 | `本地预览 · 数据不共享` |

## 为什么"不会覆盖别人"

- GitHub 模式下**一条报名 = 一条独立的 issue 评论**，新增只是追加，物理上不可能改写别人的记录。
- 退出只删自己那条评论（按名字精确定位）。
- 不做"读整份 JSON → 改 → 写回"这种操作，所以两个人同时点也不会互相冲掉。

## 文件说明

| 文件 | 作用 |
| --- | --- |
| `index.html` | 整个界面 + 逻辑，零依赖，可直接托管 |
| `config.js` | **唯一要改的东西**：GitHub owner / repo / token（或 Supabase） |
| `GITHUB.md` | **纯 GitHub 部署步骤 + 排错表** |
| `DEPLOY.md` | 备选方案：Supabase 当数据库 |
| `dev/mock-github.mjs` | 本地假 GitHub API，没有 token 也能先试一遍 |
| `server.mjs` / `start.command` / `data.json` | 仅局域网临时用，部署上线不需要 |
| `supabase.sql` | 用 Supabase 时的建表脚本 |

> 推 GitHub 时只需要 `index.html` + `config.js` 两个文件。

## 交互约定

- **填名字 → 点格子 = 报名**；重复点同一个格子不会产生第二条记录。
- **点自己那颗紫色标签 = 退出**，只删自己那条。
- 名字只存在自己浏览器（`localStorage`），不传到任何服务器；换设备要重新填一次名字。
- 默认每 15 秒同步一次（`pollMs` 可改）。切到别的标签页暂停，切回来立即刷新。
- 本地留一份缓存，断网时还能看到上次内容。

## 隐私与风险（重要）

页面是公开的，`config.js` 里的 token 也就公开了。所以别人拿到网址就能改这个日历的数据。
把风险限制在小范围的做法：

- token 用**细粒度 PAT**，只授权**一个仓库**的 **Issues 读写**，其他权限全关；
- 这个仓库**只放日历**，不放任何私人内容；
- 被乱改就去 GitHub **Revoke** 掉旧 token，生成新的填回 `config.js`，再 push 一次。

## 改样式 / 改时段

- 颜色：`index.html` 里 `:root` 的 `--ice-*` / `--violet-*` 变量。
- 时间段：`index.html` 里的 `SLOTS` 数组。
- 标题小字：`config.js` 的 `subtitle`。

## 局域网接口（供参考，云端不用）

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/state` | `{rev, entries:{"2026-12-22\|am":["小李", ...]}}` |
| POST | `/api/join` | `{date, slot, name}`，已存在则忽略 |
| POST | `/api/leave` | `{date, slot, name}`，只删这一条 |
