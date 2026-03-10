# NanoNote

个人笔记软件，基于浏览器的 Markdown 笔记编辑器。

## 功能特性

- ✨ **纯前端实现**：无需后端，浏览器即可运行
- 📁 **知识库管理**：选择本地文件夹作为知识库
- 📝 **Markdown 编辑**：支持富文本 Markdown 编辑器
- 🎨 **自定义样式**：支持自定义字体、字号、颜色、间距等文档样式
- 🌳 **双视图模式**：树形目录/扁平列表可切换
- 💾 **本地存储**：笔记保存为 Markdown 文件，完全本地
- 🔄 **自动保存**：编辑内容 2 秒后自动保存
- ⚙️ **知识库设置**：每个知识库独立配置，存储在 `.nanonote/config.json`

## 技术栈

- React 19 + TypeScript 5
- Vite 7（构建工具）
- Milkdown 7（Markdown 编辑器）
- Zustand 5（状态管理）
- Tailwind CSS 4（样式）
- File System Access API（文件系统访问）

## 快速开始

```bash
cd web
npm install
npm run dev
```

然后访问 http://localhost:5173

## 使用说明

1. 点击顶部「打开知识库」按钮选择一个本地文件夹
2. 在左侧笔记列表中查看已有笔记
3. 点击笔记进行编辑
4. 点击「新建」按钮创建新笔记
5. 点击「⚙️ 设置」按钮自定义文档样式（字体、字号、颜色、间距等）

## 项目文档

- [需求文档](./docs/requirements/)
- [任务拆解](./docs/tasks/)
- [架构文档](./docs/architecture/)
- [名词术语表](./docs/architecture/glossary.md)

## 浏览器兼容性

- Chrome 86+
- Edge 86+
- Firefox（部分功能受限）
- Safari（部分功能受限）

**注意**：必须使用 HTTPS 或 localhost 访问。

## 项目结构

```
NanoNote/
├── docs/               # 文档
├── web/                # 前端项目
│   ├── src/
│   │   ├── components/  # 组件
│   │   ├── stores/      # 状态管理
│   │   ├── types/       # 类型定义
│   │   └── utils/       # 工具函数
│   └── package.json
└── README.md
```
