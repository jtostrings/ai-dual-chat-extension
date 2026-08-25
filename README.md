# AI Dual Chat (Perplexity & Arena) 浏览器扩展

本扩展专为你定制，用于在 Chrome / Edge 浏览器中实现 **Perplexity AI** 与 **LMSYS Chatbot Arena** 的左右双屏对比，并在底部提供统一输入框进行同步提问与多轮追问。

---

## ✨ 核心特性

1. **直接复用当前浏览器会话**：
   - 两个网页均在当前浏览器安全上下文中加载，已登录的账号、Pro 特权、历史会话完全保持可用，无需额外登录。
2. **左右双栏分屏 + 可拖拽调宽**：
   - 左侧：Perplexity AI（搜索与问答）。
   - 右侧：LMSYS Chatbot Arena（双模型盲测与对话）。
   - 中间分隔条支持左右自由拖拽调整宽度。
3. **底部常驻统一提问框**：
   - 在底部输入一次提示词，点击「发送」或按 `Enter`，两个平台同时填入并触发提交。
   - 支持多轮对话与二次追问。

---

## 🚀 安装步骤（1 分钟完成）

1. 打开 Chrome / Edge / Brave 浏览器，在地址栏输入：
   `chrome://extensions` (Edge 浏览器输入 `edge://extensions`)
2. 开启右上角的 **「开发者模式」 (Developer mode)**。
3. 点击左上角的 **「加载已解压的扩展程序」 (Load unpacked)** 按钮。
4. 选择目录：
   `E:\work\codex-work\temp\ai-dual-chat-extension`
5. 安装完成后，在浏览器右上角扩展栏点击 **AI Dual Chat** 图标，或直接打开扩展中的 `workspace.html` 页面即可开始使用！

---

## 🛠️ 文件清单

- `manifest.json`：Chrome 扩展配置（MV3）
- `rules.json`：动态剥离 iframe 嵌套限制头
- `workspace.html`：左右分屏界面与底部统一提问框
- `workspace.js`：分屏交互与跨 Frame 消息调度
- `content-perplexity.js`：Perplexity 网页端的输入注入与自动提交
- `content-arena.js`：Arena 网页端的输入注入与自动提交
