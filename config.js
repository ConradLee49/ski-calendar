/* ============================================================
   滑雪日历 · 配置（只改这一个文件）
   ------------------------------------------------------------
   存储后端按下面顺序自动选择，前面的填了就优先用前面的：

   ① github  —— 纯 GitHub：仓库 + Issue 当数据库（本文件推荐的默认方案）
   ② supabase —— 想换成云数据库时用
   ③ 局域网   —— 上面两个都空 + 用 server.mjs 打开
   ④ 本地预览 —— 直接双击 index.html

   GitHub 方案怎么准备，见同目录 GITHUB.md。
   ============================================================ */

window.SKI_CONFIG = {
  /* ---------- ① 纯 GitHub（推荐） ---------- */
  github: {
    owner: 'ConradLee49',   // 你的 GitHub 用户名
    repo: 'ski-calendar',   // 专门给日历用的仓库名
    // 下面这一项**故意留空**：GitHub 的 push protection 不允许把 token 提交进仓库，
    // 口令改为在页面里填一次（存在各人浏览器本地），或用 #t=xxx 链接分享。
    token: '',
    issuePrefix: 'ski-',    // 每个月自动建一个 issue：ski-2026-12
    apiBase: '',            // 高级：一般留空（仅测试/GitHub Enterprise 才填）
  },

  /* ---------- ② Supabase（可选，填了会覆盖 github） ---------- */
  supabase: {
    url: '',
    key: '',
  },
  table: 'signups',

  // 自动同步间隔（毫秒）。GitHub 模式下带 ETag，没变化时不计入限额
  pollMs: 15000,

  // 页面标题旁边的副标题
  subtitle: '雪季排班',
};
