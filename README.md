<div align="center">
  <img src="./logo.png" alt="薯鲜生 Logo" width="96" />
  <h1>薯鲜生（Shu Xian Sheng）</h1>
  <p>专注于原产地精品红薯、紫薯及薯类深加工产品的移动端生鲜电商应用</p>
  <p>支持 Web 端与 Android 原生客户端（Capacitor）</p>

  <p>
    <a href="https://syheppy.github.io/app/"><strong>在线预览（GitHub Pages）</strong></a>
    ·
    <a href="#界面预览">界面截图</a>
    ·
    <a href="#快速开始">快速开始</a>
  </p>
</div>

---

## 项目简介

**薯鲜生**是一款面向移动端体验设计的农业生鲜电商应用，采用暖色调自然极简风格，完整覆盖生鲜电商的浏览、选购、下单、支付与个人中心全链路体验。

项目支持 **Supabase 云端后端模式** 与 **本地离线演示模式（Mock）** 一键切换，无需部署后端即可直接在线体验完整前端界面与交互。

---

## 核心功能

- **首页导购**：轮播广告横幅、品牌保障标签、热销爆款、为您推荐、活动弹窗公告
- **分类与搜索**：左侧分类导航 + 右侧商品网格（蜜薯系列、紫薯系列、红薯系列、薯类加工品、礼盒专区），支持综合/价格/销量排序与关键词全文检索
- **商品详情**：规格选择、产地/口感信息展示、收藏夹、加入购物车与立即购买
- **购物与交易链路**：购物车数量管理、结算页（收货地址/优惠券选择）、模拟支付与支付成功页
- **个人中心与设置**：订单列表/订单详情、收货地址管理、优惠券、我的收藏、个人资料编辑、深浅色主题及完整的设置中心页面
- **原生移动端适配**：基于 Capacitor 打包 Android APK，支持定位等移动端能力

---

## 界面预览

| 首页 | 分类 | 商品搜索 | 购物车 | 个人中心 |
| :---: | :---: | :---: | :---: | :---: |
| <img src="./src/screenshots/01-home.png" width="160" /> | <img src="./src/screenshots/03-category.png" width="160" /> | <img src="./src/screenshots/04-search.png" width="160" /> | <img src="./src/screenshots/11-cart.png" width="160" /> | <img src="./src/screenshots/12-profile.png" width="160" /> |

| 启动页 | 结算页 | 订单列表 | 优惠券 | 设置中心 |
| :---: | :---: | :---: | :---: | :---: |
| <img src="./src/screenshots/02-splash.png" width="160" /> | <img src="./src/screenshots/17-checkout.png" width="160" /> | <img src="./src/screenshots/13-orders.png" width="160" /> | <img src="./src/screenshots/15-coupons.png" width="160" /> | <img src="./src/screenshots/20-settings.png" width="160" /> |

> 更多页面截图见 [`src/screenshots/`](./src/screenshots) 目录。

---

## 技术栈

| 分类 | 技术选型 |
| :--- | :--- |
| 前端框架 | Vue 3 (`<script setup>`) + Vue Router 4 |
| 构建工具 | Vite 8 |
| 样式方案 | Tailwind CSS 4 |
| 动效与图标 | GSAP + Lucide Vue Next |
| 后端服务 | Supabase（PostgreSQL + Auth + Storage），支持本地 Mock 离线运行 |
| 跨端打包 | Capacitor 8（Android） |

---

## 目录结构

```text
├── .github/workflows/   # GitHub Pages 自动部署工作流
├── android/             # Capacitor Android 原生工程
├── public/storage/      # 离线演示用商品、轮播图、分类图标及弹窗图片
├── supabase/migrations/ # 数据库建表与初始化种子 SQL
└── src/
    ├── assets/          # 静态图标与全局样式
    ├── components/      # 通用组件、首页组件、布局组件、设置组件
    ├── composables/     # 组合式函数（认证、购物车、定位、主题、提示）
    ├── data/            # 本地离线 Mock 数据
    ├── router/          # 路由配置
    ├── utils/           # Supabase 客户端 / Mock 适配层与动画工具
    └── views/           # 27 个业务页面视图
```

---

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 本地启动（默认离线演示模式，开箱即用）

```bash
npm run dev
```

启动后浏览器访问 `http://localhost:5173/` 即可预览完整界面。

### 3. 连接真实 Supabase 后端（可选）

1. 复制 `.env.example` 为 `.env`，填入你的 Supabase 配置并关闭 Mock 模式：
   ```env
   VITE_USE_MOCK=false
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
   ```
2. 在 Supabase SQL Editor 中按顺序执行 [`supabase/migrations/`](./supabase/migrations) 下的 SQL 文件初始化表结构。

### 4. 构建生产版本

```bash
npm run build
```

---

## 在线预览部署（GitHub Pages）

仓库已配置 [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml)：

1. 在 GitHub 仓库进入 **Settings → Pages**
2. **Build and deployment → Source** 选择 **GitHub Actions**
3. 推送代码到 `main` 分支后自动构建并发布至 `https://syheppy.github.io/app/`
