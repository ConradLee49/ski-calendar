# 部署成"不依赖电脑"的共享日历（20 分钟，全免费）

做完这两步，这个日历就是一个**独立网址**：谁拿到链接都能填，你的电脑关机也不影响。

- 页面（`index.html` + `config.js`）→ **GitHub Pages** 托管
- 数据（谁报哪天哪个时段）→ **Supabase** 云数据库

> 只给少数几个人用，不需要域名、不需要服务器、不需要信用卡。

---

## 第 1 步：建数据库（Supabase）

1. 打开 <https://supabase.com> → **Start your project** → 用 GitHub 账号登录。
2. **New project**：名字随便填（如 `ski-calendar`），Region 选 **Northeast Asia (Tokyo)** 或 **Singapore**（离得近、快），数据库密码随便生成一个记下来（本项目用不到它，但要填）。
3. 等 1～2 分钟项目初始化完成。
4. 左侧 **SQL Editor** → **New query** → 把本目录 `supabase.sql` 的全部内容粘进去 → 点 **Run**。
   看到 `Success. No rows returned` 就成功了（表 `signups` 已建好，读写权限已放开）。
5. 左侧 **Project Settings → API**，抄下两个值：
   - **Project URL**：`https://xxxxxxxx.supabase.co`
   - **anon public** key：`eyJhbGciOi...`（很长一串）

> `anon` key 是设计上就公开给浏览器的（真正的安全靠数据库的行级权限规则），所以写进 `config.js` 没问题。
> **千万别**把 `service_role` key 写到前端 —— 那个是管理员钥匙。

## 第 2 步：填配置

打开 `config.js`，把两个值填进去：

```js
window.SKI_CONFIG = {
  supabase: {
    url: 'https://xxxxxxxx.supabase.co',   // ← Project URL
    key: 'eyJhbGciOi...'                    // ← anon public key
  },
  table: 'signups',        // 表名，和 supabase.sql 里一致
  pollMs: 4000,            // 自动刷新间隔（毫秒），越小越实时、越费流量
  subtitle: '雪季排班'      // 标题右边那行小字
};
```

填完保存即可 —— 页面右上角的小圆点变绿并显示 **Supabase · 已同步**，就说明连上了。

## 第 3 步：把页面放到网上（GitHub Pages）

没有 GitHub 的话先在 <https://github.com> 注册（免费）。

**方法 A：网页点几下（不用命令行）**

1. GitHub 右上 **+ → New repository**，名字如 `ski-calendar`，选 **Public**，**Create**。
2. 进入仓库 → **Add file → Upload files** → 把 `index.html` 和 `config.js` 拖进去 → **Commit changes**。
3. **Settings → Pages** → Source 选 **Deploy from a branch** → Branch 选 **main**、目录选 **/ (root)** → **Save**。
4. 等 1 分钟刷新，页面顶部会出现你的网址：
   `https://<你的用户名>.github.io/ski-calendar/`

**方法 B：命令行**

```bash
cd ~/Desktop/SkiCalendar
git init -b main
git add index.html config.js
git commit -m "ski calendar"
# 先在 GitHub 建好空仓库 ski-calendar，然后：
git remote add origin https://github.com/<用户名>/ski-calendar.git
git push -u origin main
# 之后同样到 Settings → Pages 选 main / (root)
```

## 第 4 步：发链接

把 `https://<用户名>.github.io/ski-calendar/` 发到群里。每个人：

1. 在左上角填自己的名字（只存在自己浏览器里，不会传到服务器）；
2. 点某天的 **上午 / 下午 / 夜场** → 自己就加进去了；
3. 想退出就点自己那个紫色的名字。

同一格可以叠很多人，数据库有唯一约束，**重复点不会重复记录，也永远不会覆盖别人**。

---

## 数据怎么看 / 怎么备份

- **网页里看**：Supabase → **Table Editor** → `signups`，就是一个普通表格（date / slot / name / created_at）。
- **导出 CSV**：Table Editor 右上角菜单 → **Export → CSV**。
- **清空某个人的记录**：在表格里选中那行删掉即可。
- **换赛季重来**：SQL Editor 里执行 `delete from public.signups;`

## 常见问题

| 现象 | 原因 / 处理 |
| --- | --- |
| 右上角显示 `<局域网> · 未连接` | 你打开的是本地文件或旧版页面；确认 `config.js` 里 URL / key 填了、且页面是 `https://...` 打开的 |
| 显示 `Supabase · 未连接`<br>悬停有红字 | ① URL/key 填错；② `supabase.sql` 没执行（表不存在）；③ 浏览器缓存，强制刷新 `Cmd+Shift+R` |
| 别人填了但我看不到 | 最多等 `pollMs` 毫秒；切回页面会自动刷新一次。仍然不行就检查数据库里是否真有那行 |
| 打开报 `Invalid API key` | key 复制少了字符，或复制成了 `service_role` 的 key |
| 一周多没人用后变慢 / 打不开 | Supabase 免费项目**闲置约 1 周会休眠**，登录后台点一下 **Restore** 即可；日常有人用就不会睡 |
| 想改时间段（如加"全天"） | 改 `index.html` 里的 `SLOTS` 数组，并改 `supabase.sql` 里 `slot` 的 `check` 约束 |

## 免费额度够用吗

| 项 | Supabase 免费额度 | 本项目实际用量（10 人、4 秒轮询、只看白天） |
| --- | --- | --- |
| 数据库 | 500 MB | 一次报名 ~50 字节，一年不到 1 MB |
| 流量 | 5 GB / 月 | 一次轮询 ~300 字节 × 10 人 × 每天 4 小时 ≈ 40 MB / 月 |
| 请求数 | 不限 | 远低于任何限制 |

结论：**基本用不完**。真正要注意的只有"闲置休眠"。
