# 纯 GitHub 部署（不用任何其他服务）

网址：**https://conradlee49.github.io/ski-calendar/** ← 已经上线了

数据放在你自己仓库的 Issue 里：每月自动建一个 `ski-2026-12` 的 issue，
**每条评论 = 一条报名**。新增就是加评论、退出就是删评论 —— 天然只追加，不会覆盖别人。

---

## 已经做好的部分（不用再动）

| 项目 | 状态 |
| --- | --- |
| 仓库 `ConradLee49/ski-calendar` | 公开 ✓ Issues 开启 ✓ |
| 代码推送 | `main` ✓ |
| GitHub Pages | 已开启并构建成功 ✓ |
| `config.js` | `owner` / `repo` 已填好 ✓ |

## ⚠️ 唯一要注意的坑：token 不能进仓库

GitHub 的 **push protection** 会直接拦下任何包含 token 的文件：

```
409 Repository rule violations found
Secret detected in content
```

所以本项目的设计是：**token 只存在每个人自己的浏览器里**（`localStorage`），
仓库里只有一个空的 `token: ''`。第一次打开页面时粘一次，之后一直记住。

---

## 你要做的：把「口令」发出去

### ① 生成口令（只做一次）

<https://github.com/settings/personal-access-tokens/new>

| 项目 | 填什么 |
| --- | --- |
| Token name | `ski-calendar` |
| Expiration | 90 days 或 1 year |
| Repository access | **Only select repositories** → 只选 `ski-calendar` |
| Permissions → Repository permissions | 只把 **Issues** 设成 **Read and write**，其余全 No access |

点 **Generate token**，复制 `github_pat_...`。
（这把口令只能读写这一个仓库的 Issues，别的什么都干不了。）

### ② 发给朋友，两种方式任选

**方式 A：直接发网址 + 口令（最省事）**

```
网址：https://conradlee49.github.io/ski-calendar/
口令：github_pat_xxxxxxxx
```

朋友打开网址 → 页面上会出现「共享口令」输入框 → 粘进去点保存 → 立刻能用，以后不用再填。

**方式 B：一条链接搞定（不用手输）**

把口令拼在网址后面，注意是 `#` 不是 `?`（井号后面的内容不会上传到服务器）：

```
https://conradlee49.github.io/ski-calendar/#t=github_pat_xxxxxxxx
```

朋友点开就自动保存并进入可用状态，地址栏里的口令会被自动抹掉。

### ③ 自己先用一次

用同一把口令在自己浏览器里打开，确认右上角变成 **`GitHub · 已同步`**，
然后随便点一格报名试试（第一次会自动创建 `ski-2026-12` 这个 issue）。

---

## 日常使用

| 想做的事 | 怎么做 |
| --- | --- |
| 报名 | 左上填名字 → 点某天的 上午/下午/夜场 |
| 退出 | 点自己那颗紫色标签 |
| 看谁报了什么 | 仓库 → **Issues** → `ski-2026-12`，评论内容就是 `日期\|时段\|名字` |
| 删掉某条 | 点那条评论右上角 `...` → Delete |
| 清空某个月 | 在 issue 里删评论，或直接把整个 issue 删掉（下个月自动重建） |
| 换设备 / 清了浏览器缓存 | 重新粘一次口令（口令在你自己的聊天记录里） |
| 口令过期或被撤销 | 生成新口令，群里再发一次；旧页面会提示 `Token 无效或已过期` |
| 想让这台设备忘记口令 | 页面底部「清除已保存的口令」 |

## 为什么"不会覆盖别人"

- 一条报名 = 一条**独立**的 issue 评论，新增只是追加，物理上不可能改写别人的记录。
- 退出只删自己那条评论（按名字精确定位）。
- 不做"读整份数据 → 改 → 写回"这种操作，所以多人同时点也不会互相冲掉。
- 同一格可以叠很多人；同一个人重复点同一格不会产生第二条。

## 安全边界（请知悉）

- 拿到网址**和**口令的人，能改这个日历的数据（因为大家共用一把口令，没有账号体系）。
  页面上任何人的名字都能被"退出"——小圈子自用没问题，别放到公开场合。
- 口令权限被压到最小：只对一个仓库的 Issues 读写。即使泄露，受影响也只有这个日历。
- 要收紧：口令过期后不续，或者换用带账号的方案（`DEPLOY.md` 里的 Supabase，匿名 key 是设计上就公开的，不会被 push protection 拦）。

## 排错

右上角小圆点橙色 = 没连上，**鼠标悬停会显示具体原因**：

| 提示 | 原因 / 处理 |
| --- | --- |
| `Token 无效或已过期` | 口令复制不全、过期或已撤销 → 换新的 |
| `Token 权限不够：需要 Issues 读写权限` | ① 的 Issues 权限没设成 Read and write |
| `仓库或 issue 找不到` | `owner` / `repo` 拼错，或仓库不是 Public |
| `这个仓库的 Issues 功能被关掉了` | 仓库 Settings → Features → 勾上 Issues |
| `请求太频繁` | 把 `config.js` 里的 `pollMs` 调大（默认 15000） |
| 显示 `GitHub · 待填口令` | 还没粘口令，粘一次即可 |
| 显示 `本地预览 · 数据不共享` | `owner` / `repo` 没填全，或浏览器缓存 → `Cmd+Shift+R` |
| 改了 `config.js` 但页面没变 | Pages 有约 1 分钟延迟；也可能是浏览器缓存 |

## 可选：不碰真仓库先试一遍

`dev/mock-github.mjs` 是本地假 GitHub API，没有 token 也能验证整套读写逻辑：

```bash
node dev/mock-github.mjs      # 终端 A
python3 -m http.server 8800   # 终端 B
```

`config.js` 里改成
`{ owner:'me', repo:'ski', token:'', issuePrefix:'ski-', apiBase:'http://localhost:8799' }`，
打开 <http://localhost:8800>，在「共享口令」里填 `test-token` 就能随便点。测完改回来。
