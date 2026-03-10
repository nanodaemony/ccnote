# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

待办事项应用 - 跨平台移动应用（React Native + Expo）
支持功能：创建待办、完成待办、删除待办

## Tech Stack

- **Framework**: React Native 0.83.2
- **Platform**: Expo ~55.0.5
- **Language**: JavaScript (ES6+)
- **Target**: iOS, Android, Web

## Build & Development

```bash
cd todo-app

# 安装依赖
npm install

# 启动开发服务器
npm start

# 构建 Android APK
npx eas build -p android --profile preview

# 构建 iOS (需要 Apple Developer 账号)
npx eas build -p ios
```

## Project Structure

- `App.js` - 主应用入口，包含所有 UI 和业务逻辑
- `app.json` - Expo 配置（应用名称、包名、图标等）
- `eas.json` - EAS Build 配置（打包配置）
- `assets/` - 静态资源（图标、启动图）

## Working Directory

- Primary working directory: `/Users/nano/claude/nanonote`
- Platform: macOS (Darwin)
- Shell: zsh
