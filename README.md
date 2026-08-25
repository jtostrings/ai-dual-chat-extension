# 🚀 AI Dual Chat (Perplexity & LMSYS Arena) 浏览器扩展

[![Manifest V3](https://img.shields.io/badge/Chrome_Extension-Manifest_V3-blue.svg)](https://developer.chrome.com/docs/extensions/mv3/intro/)

**AI Dual Chat** 是一款专为高效 AI 对比分析打造的 Chrome / Edge 浏览器扩展。它将 **Perplexity AI**（强于实时搜索与知识提炼）与 **LMSYS Chatbot Arena**（强于多模型盲测与直接对比）整合在同一个分屏工作台中，并在底部提供统一输入框，实现一键同步发送提问与多轮二次追问。

> 🌐 **作者推荐 AI 工具平台**：欢迎体验作者自研的一站式 AI 效率与工具平台 👉 **[ai.tostring.site](https://ai.tostring.site)**

![image-20260825224948996](images/image-20260825224948996.png)

---

## ✨ 核心特性

- 🔒 **无缝共享宿主 Session（无需重新登录）**
  - 在当前浏览器的安全上下文中直接加载原生网页，完美保留您已登录的账号、Pro 订阅特权、历史对话记录及个性化设置。

- ↔️ **左右双栏分屏 + 自由拖拽调宽**
  - **左侧屏**：默认嵌入 `Perplexity AI`（搜索与问答）。
  - **右侧屏**：默认嵌入 `LMSYS Chatbot Arena` Side-by-Side 模式（双模型盲测/对比）。
  - **拖拽调节**：中间内置动态分割条，鼠标按住即可在 `15% ~ 85%` 范围内自由调整左右屏宽度比例。

- 💬 **底部常驻统一提问框（支持多轮追问）**
  - 底部统一文本框输入提示词，按下 `Enter` 或点击 `Send`，即可通过后台管道**同步填入**两侧 AI 界面并自动触发提交。
  - 支持上下文连续对话与多次二次追问。

- 🤖 **Arena 自动化模型预选**
  - 右侧 Arena 页面加载时，自动脚本将尝试为您在 Side-by-Side 界面中预置前沿大模型（如 Grok / Claude 系列），减少手动搜索配置成本。

- ⚡ **快捷辅助控制**
  - 快捷按钮提供左屏单独刷新 (`L`)、右屏单独刷新 (`R`) 及双屏同步重置 (`Reset`) 功能。

---

## 🔬 架构与技术原理

```
                           +-------------------------------------+
                           |      workspace.html (工作台)        |
                           |  [ Left Frame ]   [ Right Frame ]   |
                           +--------+-----------------+----------+
                                    |                 |
                                    v (用户输入 Prompt)
                           +-------------------------------------+
                           |    workspace.js (调度发送请求)      |
                           +------------------+------------------+
                                              | chrome.runtime.sendMessage
                                              v
                           +-------------------------------------+
                           |   background.js (Service Worker)    |
                           |  - getAllFrames 获取跨域 Frame 节点  |
                           |  - scripting.executeScript 动态注入 |
                           +--------+-----------------+----------+
                                    |                 |
                +-------------------+                 +-------------------+
                v                                                         v
   +-------------------------+                               +-------------------------+
   |   Perplexity Frame      |                               |       Arena Frame       |
   | (DOM Setter & Event)    |                               |  (Auto Model Selector   |
   +-------------------------+                               |    & DOM Prompt Inject) |
                                                             +-------------------------+
```

1. **`declarativeNetRequest` 动态响应头拦截 (Bypassing Iframe Blocking)**
   - 主流 AI 网站通常设置了 `X-Frame-Options` 和 `Content-Security-Policy (CSP)` 防范 iframe 嵌套。
   - 本扩展利用 Chrome MV3 的 `declarativeNetRequest` 机制 (`rules.json`)，在网络请求层动态剥离 `x-frame-options`、`content-security-policy`、`cross-origin-embedder-policy` 等标头，实现流畅的安全内嵌。

2. **跨 Frame 消息中转与原生 DOM 状态触发 (Cross-Frame Prompt Injection)**
   - 后台 Service Worker (`background.js`) 使用 `chrome.webNavigation.getAllFrames` 检索当前 Tab 中的跨域子 Frame。
   - 通过 `chrome.scripting.executeScript` 注入特定选择逻辑，自动寻找 `textarea` 或 `contenteditable` 元素。
   - 通过原生原型链 `HTMLTextAreaElement.prototype` 的 `value` Setter 绑定事件通知（`input` / `change`），绕过 React/Vue 虚拟 DOM 状态未更新的问题，精准触发提交按钮。

---

## 🚀 安装步骤

1. **下载 / 克隆代码库**
   将本仓库代码下载或 Clone 到本地目录。

2. **开启浏览器开发者模式**
   - **Chrome / Brave**：在地址栏输入 `chrome://extensions`
   - **Microsoft Edge**：在地址栏输入 `edge://extensions`
   - 勾选右上角/左侧的 **「开发者模式」(Developer mode)**。

3. **加载已解压的扩展程序**
   - 点击 **「加载已解压的扩展程序」(Load unpacked)** 按钮。
   - 选择本项目的根目录。

4. **启动使用**
   - 点击浏览器右上角扩展图标 **AI Dual Chat**，或直接在浏览器打开扩展页面 `workspace.html` 即可进入双屏工作台。

---

## 🛠️ 文件清单与职责

| 文件名 | 职责说明 |
| :--- | :--- |
| `manifest.json` | 扩展配置文件（Manifest V3），声明 `declarativeNetRequest`、`scripting`、`tabs` 等权限 |
| `rules.json` | 网络请求重写规则，负责解包和剥离网页防嵌入响应头（`X-Frame-Options` / `CSP` 等） |
| `background.js` | 后台 Service Worker 脚本，处理扩展图标点击事件与跨 Frame 脚本注入调度 |
| `workspace.html` | 双屏主工作台页面结构与 CSS 样式（Flex 布局、拖拽条、底部固定提问栏） |
| `workspace.js` | 工作台交互逻辑，包含 Split 调宽事件监听、底部输入框响应及跨 Frame 消息发包 |
| `content-arena.js` | LMSYS Arena 专属 Content Script，负责自动化大模型选择 |
| `content-perplexity.js` | Perplexity AI 专属 Content Script 挂载入口 |
| `icon*.png` | 不同分辨率下的扩展图标文件 |

---

## 🌐 更多 AI 工具推荐

欢迎体验作者打造的 AI 工具与应用平台：
- 🔗 **官网地址**：[https://ai.tostring.site](https://ai.tostring.site)
- 💡 **平台特色**：汇聚丰富前沿的大模型工具与高效 AI 应用，助您大幅提升日常学习与办公效率！

---

## ❓ 常见问题 (FAQ)

<details>
<summary><b>1. 为什么网页提示拒绝连接或加载空白？</b></summary>
<br>
请确保扩展已正确启用，并且在 <code>chrome://extensions</code> 页面检查扩展权限设置。<code>rules.json</code> 需要 <code>declarativeNetRequest</code> 权限来清除防嵌套 Header。
</details>

<details>
<summary><b>2. 提问后两侧没有同时提交怎么办？</b></summary>
<br>
当网速较慢或页面结构更新时，输入框寻找可能存在延迟。工作台内置了重试机制 (<code>Retry...</code>)；若依旧失败，可点击底部的 <code>Reset</code> 或刷新对应单侧页面重试。
</details>
