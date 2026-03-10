# 技术架构文档

## 概述

NanoNote 是一个基于浏览器的个人笔记软件，采用纯前端架构，数据存储在本地文件系统。

## 技术栈

| 层级 | 技术 | 版本 | 说明 |
|-----|------|------|------|
| 构建工具 | Vite | 7.x | 快速构建和热更新 |
| 前端框架 | React | 19.x | 组件化开发 |
| 语言 | TypeScript | 5.x | 类型安全 |
| 状态管理 | Zustand | 5.x | 轻量级状态管理 |
| Markdown编辑器 | Toast UI Editor | 3.x | 支持 WYSIWYG 模式，可自定义主题 |
| 主题系统 | CSS 变量 | - | 动态主题切换，实时预览 |
| 样式 | Tailwind CSS | 4.x | 原子化 CSS |
| 图标 | Lucide React | - | 现代图标库 |

## 架构图

```
┌─────────────────────────────────────────────────────────────┐
│                     Browser (React App)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │   Header     │  │   Sidebar    │  │   Main Editor    │   │
│  │              │  │   NoteList   │  │   MarkdownEditor │   │
│  │  Knowledge   │  │   Tree/Flat  │  │                  │   │
│  │  Selector    │  │   View       │  │                  │   │
│  └──────┬───────┘  └──────┬───────┘  └────────┬─────────┘   │
│         │                 │                    │             │
│         └─────────────────┴────────────────────┘             │
│                          │                                   │
│                    Zustand Store                             │
│              ┌───────────┴───────────┐                       │
│              ▼                       ▼                       │
│      localStorage (Config)    File System Access API         │
│              │                       │                       │
│              │                       ▼                       │
│              │               本地文件系统                     │
│              │               (Markdown 文件)                 │
│              ▼                                               │
│        配置持久化                                           │
│        (视图模式等)                                          │
└─────────────────────────────────────────────────────────────┘
```

## 目录结构

```
web/
├── src/
│   ├── components/          # 组件
│   │   ├── Layout.tsx      # 布局组件
│   │   ├── KnowledgeBaseSelector.tsx  # 知识库选择
│   │   ├── NoteList.tsx    # 笔记列表
│   │   └── MarkdownEditor.tsx  # Markdown 编辑器
│   ├── stores/
│   │   └── appStore.ts     # Zustand 状态管理
│   ├── types/
│   │   └── index.ts        # TypeScript 类型定义
│   ├── utils/
│   │   └── fileSystem.ts   # 文件系统 API 封装
│   ├── App.tsx             # 主应用组件
│   ├── main.tsx            # 入口文件
│   └── index.css           # 全局样式
├── public/                 # 静态资源
├── dist/                   # 构建输出
├── package.json           # 依赖配置
├── vite.config.ts         # Vite 配置
└── tsconfig.json          # TypeScript 配置
```

## 数据流

### 知识库打开流程

```
用户点击"打开知识库"
        ↓
showDirectoryPicker()
        ↓
用户选择文件夹
        ↓
scanKnowledgeBase()
        ↓
递归扫描所有 .md 文件
        ↓
构建笔记列表 + 笔记树
        ↓
更新 Zustand Store
        ↓
UI 渲染笔记列表
```

### 笔记编辑流程

```
用户点击笔记
        ↓
readNote() 读取内容
        ↓
更新 editorContent
        ↓
渲染 MarkdownEditor
        ↓
用户编辑内容
        ↓
onChange 触发
        ↓
设置 hasUnsavedChanges
        ↓
防抖 2 秒后保存
        ↓
writeNote() 写入文件
        ↓
重新扫描刷新列表
```

## 核心模块

### 1. File System Access API 封装 (utils/fileSystem.ts)

| 函数 | 功能 |
|------|------|
| `selectKnowledgeBase()` | 打开文件夹选择器 |
| `scanKnowledgeBase()` | 扫描知识库所有笔记 |
| `readNote()` | 读取笔记文件内容 |
| `writeNote()` | 写入笔记文件 |
| `createNote()` | 创建新笔记 |
| `deleteNote()` | 删除笔记 |

### 2. 状态管理 (stores/appStore.ts)

| State | 说明 |
|-------|------|
| `currentKnowledgeBase` | 当前知识库 |
| `notes` | 扁平笔记列表 |
| `noteTree` | 树形笔记结构 |
| `selectedNote` | 当前选中笔记 |
| `viewMode` | 视图模式 (tree/flat) |
| `editorContent` | 编辑器内容 |
| `hasUnsavedChanges` | 是否有未保存修改 |

## 浏览器兼容性

| 浏览器 | 版本 | 说明 |
|--------|------|------|
| Chrome | 86+ | 完全支持 |
| Edge | 86+ | 完全支持 |
| Firefox | 部分 | File System Access API 支持有限 |
| Safari | 部分 | File System Access API 支持有限 |

**注意**：由于使用 File System Access API，应用必须在 HTTPS 或 localhost 环境下运行。

## 安全措施

1. **用户授权**：访问文件夹必须用户显式授权
2. **沙箱限制**：无法访问任意路径，只能通过选择器
3. **权限验证**：每次操作前验证句柄权限

## 性能优化

1. **防抖保存**：编辑内容 2 秒后自动保存，避免频繁写入
2. **局部更新**：保存后仅刷新笔记列表，不影响编辑器
3. **懒加载**：仅在需要时读取笔记内容

## 后续优化方向

1. 支持子文件夹创建和管理
2. 搜索功能
3. 笔记排序和过滤
4. Markdown 预览模式
5. 图片附件支持
