# Aside

Aside 是一个具有持久记忆的非线性个人思考空间。当前工程提供 Electron 桌面窗口和基础开发环境。启动后点击「检查桌面连接」，窗口会通过 Preload 向主进程读取应用版本。

## 开发

使用 Node.js 22.13+（22.x）或 24+，以及 `package.json` 指定的 pnpm 版本。

```sh
pnpm install
pnpm dev
```

| 命令                                | 用途                                     |
| ----------------------------------- | ---------------------------------------- |
| `pnpm typecheck`                    | 检查各进程的 TypeScript 类型             |
| `pnpm lint`                         | 检查代码和进程间导入约束                 |
| `pnpm format:check` / `pnpm format` | 检查或修正 Prettier 格式                 |
| `pnpm build`                        | 构建 Main、Preload 和 Renderer 到 `out/` |
| `pnpm preview`                      | 在 Electron 中启动 `out/` 中的生产构建   |
| `pnpm package`                      | 生成当前平台的解包应用到 `dist/`         |
| `pnpm dist`                         | 生成当前平台的安装包或分发文件到 `dist/` |

首次安装依赖需访问 npm 注册表。`pnpm dev` 和 `pnpm preview` 会通过 Electron 官方的 `install-electron` 命令检查运行时，缺少时下载对应平台的二进制文件。分发目标为 Windows NSIS、macOS DMG、Linux AppImage。项目目前用于本地构建，正式发布时再配置代码签名及平台发布条件。

## 目录

| 路径            | 职责                                       |
| --------------- | ------------------------------------------ |
| `src/main/`     | 应用生命周期、窗口、权限与 IPC             |
| `src/preload/`  | 通过 `contextBridge` 暴露桌面 API          |
| `src/renderer/` | React 界面、shadcn/ui 组件与 Tailwind 主题 |
| `src/shared/`   | 跨环境共用的 IPC 契约                      |
| `docs/`         | 架构和开发规范                             |

需要新基础组件时，在仓库根目录运行 `pnpm dlx shadcn@latest add <component>`。组件源码位于 `src/renderer/src/components/ui/`，`@/` 指向 `src/renderer/src/`。

工程约束见 [AGENTS.md](AGENTS.md)、[架构说明](docs/architecture.md)和[开发规范](docs/conventions.md)。
