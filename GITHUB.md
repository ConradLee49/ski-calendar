# 纯 GitHub 部署（不用任何其他服务）

结果：一个固定网址 `https://<你的用户名>.github.io/ski-calendar/`，谁拿到都能填，**你的电脑关机也不影响**。

数据存在你自己仓库的一个 issue 里：每月自动建一个 `ski-2026-12` 的 issue，**每条评论 = 一条报名**。
新增就是加评论、退出就是删评论 —— 天然只追加、不会覆盖别人。

---

## 1. 建一个仓库

<https://github.com/new>

- Repository name：`ski-calendar`（随意）
- **Public**（必须公开，免费版 Pages 不支持私有仓库）
- 不要勾 Add a README（空仓库更省事）
- 点 **Create repository**

## 2. 确认 Issues 是开的

仓库 → **Settings** → **General** → 拉到底 **Features** → 确认 **Issues** 打勾。
（默认就是开的；如果关掉了，页面会报 "Issues 功能被关掉了"。）

## 3. 生成一个 Token

<https://github.com/settings/personal-access-tokens/new>

| 项目 | 填什么 |
| --- | --- |
| Token name | `ski-calendar` |
| Expiration | 90 days 或 1 year（到期后换一个，页面会提示） |
| Resource owner | 你自己 |
| Repository access | **Only select repositories** → 只选 `ski-calendar` |
| Permissions → Repository permissions | 只把 **Issues** 设成 **Read and write**（其余保持 No access） |

点 **Generate token**，复制那串 `github_pat_...`（只显示一次）。

> 这个 token 会明文放在公开的 `config.js` 里 —— 这是"无账号共享日历"的必然代价。
> 为了把风险压到最小：token 只授权**这一个仓库**的** Issues 读写**，别的什么都碰不到；
> 真被人乱改，去上面页面 **Revoke** 掉重新生成一个，改 `config.js` 再推一次就好。

## 4. 填 `config.js`

```js
window.SKI_CONFIG = {
  github: {
    owner: '你的用户名',        // 如 lixiaoming
    repo: 'ski-calendar',
    token: 'github_pat_xxxxxx',
    issuePrefix: 'ski-',
    apiBase: '',
  },
  supabase: { url: '', key: '' },
  table: 'signups',
  pollMs: 15000,
  subtitle: '雪季排班',
};
```

## 5. 推上去（在 `~/Desktop/SkiCalendar` 里执行）

这台机器没有 `gh` / `brew`，用系统自带的 git 就行。**先换成你的用户名和邮箱**：

```bash
cd ~/Desktop/SkiCalendar
git init -b main
git config user.name  "你的GitHub用户名"
git config user.email "你的GitHub邮箱"
git add index.html config.js
git commit -m "ski calendar"
git remote add origin https://github.com/你的用户名/ski-calendar.git
git push -u origin main
```

推送时会问账号密码：**Username** 填 GitHub 用户名，**Password** 粘贴第 3 步的 token（不是登录密码）。
macOS 会把它存进钥匙串，之后不用再输。

> 只想先看一眼效果，可以只推这两个文件；目录里其他东西（`server.mjs`、`dev/`、`data.json` 等）不需要上传。

## 6. 开启 Pages

仓库 → **Settings** → **Pages**

- Source：**Deploy from a branch**
- Branch：**main** ，目录 **/ (root)**
- **Save**

等 1 分钟左右，页面顶部会出现：

```
https://你的用户名.github.io/ski-calendar/
```

打开它，右上角显示 **GitHub · 已同步** 就说明全通了。

## 7. 发链接

把网址发群里。每个人：

1. 左上角填自己名字（只存在自己浏览器，不上传）
2. 点某天的 **上午 / 下午 / 夜场** → 自动加进去
3. 点自己那颗紫色标签 → 退出

第一次有人报名时，仓库会自动多出一个 `ski-2026-12` 的 issue，不用管它。

---

## 看数据 / 清理

| 想做的事 | 怎么做 |
| --- | --- |
| 看谁报了什么 | 仓库 → **Issues** → 打开 `ski-2026-12`，评论内容就是 `日期\|时段\|名字` |
| 删掉某条 | 点那条评论右上角 `...` → Delete |
| 清空某个月 | 在 issue 里全选评论删除，或直接关掉/删除这个 issue（下个月会自动重建） |
| 换赛季 | 什么都不用做，新月份自动建新 issue |

## 限额与安全（够不够用）

- API 限额：**每个 token 每小时 5000 次**。页面默认 15 秒轮询一次 = 每人每小时 240 次，10 个人也才 2400 次。
  而且没变化时是 `304` 响应，**不计入限额**，所以日常几乎不消耗。
- 想更实时：把 `pollMs` 改成 `5000`（每人每小时 720 次，5 人以内都很安全）。
- 数据量：一个 issue 里评论上限非常大，一季几百条完全没压力。
- 谁都能改：所有评论都挂在同一个 token 名下，所以**技术上任何人知道别人名字就能替他退出**。
  小圈子自用没问题；要防这个就换成带账号的方案。

## 出问题怎么查

右上角小圆点橙色 = 没连上，**鼠标悬停会显示具体原因**：

| 提示 | 原因 |
| --- | --- |
| `Token 无效或已过期` | token 复制少了 / 已过期 / 已 revoke → 重新生成并改 `config.js`，再 `git commit` + `git push` |
| `Token 权限不够：需要 Issues 读写权限` | 第 3 步的 Issues 权限没设成 Read and write |
| `仓库或 issue 找不到` | `owner` / `repo` 拼错，或仓库不是 Public |
| `这个仓库的 Issues 功能被关掉了` | 第 2 步 |
| `请求太频繁` | 刷新太猛，把 `pollMs` 调大 |
| 页面显示 `本地预览 · 数据不共享` | `config.js` 里三样没填全，或浏览器缓存，`Cmd+Shift+R` 强刷 |
| 改了 `config.js` 但页面没变 | Pages 有约 1 分钟延迟；也可能是浏览器缓存 |

## 可选：不碰真仓库先试一遍

目录里有 `dev/mock-github.mjs`，一个本地假 GitHub API，可以在没有任何 token 的情况下验证整套逻辑：

```bash
node dev/mock-github.mjs          # 终端 A
python3 -m http.server 8800       # 终端 B（在项目目录）
```

然后把 `config.js` 的 `github` 改成
`{ owner:'me', repo:'ski', token:'test-token', apiBase:'http://localhost:8799' }`，
打开 <http://localhost:8800> 就能随便点。测完记得改回来。
