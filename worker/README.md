# 🎄 多人共创轻量后端部署指南（Cloudflare Workers + KV，全程 3 分钟）

不需要安装任何软件，在浏览器打开 [Cloudflare Dashboard](https://dash.cloudflare.com/) 点几下即可免费上线：

### 第 1 步：创建 1 个免费 KV 存储
1. 登录 Cloudflare Dashboard → 左侧菜单选 **Storage & Databases → KV**。
2. 点 **Create a namespace**，名字填 `christmas-tree-wishes`，点创建。

### 第 2 步：创建 Worker 并粘贴代码
1. 左侧菜单选 **Workers & Pages → Create → Create Worker**，名字填 `christmas-tree-wishes`，点 **Deploy**。
2. 点 **Edit code**，把本目录下 `worker-dashboard-copy.js` 的全部代码直接粘贴进去（纯 JS 零报错），点 **Save and deploy**。

### 第 3 步：绑定 KV 和管理员口令
1. 回到该 Worker 的 **Settings → Bindings** → 点 **Add** → 选 **KV Namespace**：
   - Variable name 填 `WISHES_KV`
   - KV namespace 选刚才建的 `christmas-tree-wishes`
2. 在 **Settings → Variables and Secrets** 里新增一条环境变量：
   - Variable name 填 `ADMIN_SECRET`
   - Value 填你自己记得住的口令（比如 `yang2026`）
3. 复制这个 Worker 的网址（例如 `https://christmas-tree-wishes.你的子域.workers.dev`）。

### 第 4 步：连上 GitHub Pages 前端
1. 打开你的 GitHub 仓库 `christmas-tree` → **Settings → Secrets and variables → Actions → Variables**。
2. 点 **New repository variable**：
   - Name 填 `VITE_WISH_API_URL`
   - Value 填你的 Worker 网址（末尾不带 `/`）
3. 重新跑一次 GitHub Actions 部署即可生效！以后自己想删不当愿望，直接在网站网址后加上 `?admin=你的口令` 点开对应星星即可一键隐藏。
