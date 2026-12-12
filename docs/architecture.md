# 架构说明

## 进程与依赖

| 层       | 职责                                             | 可依赖的项目代码                     |
| -------- | ------------------------------------------------ | ------------------------------------ |
| Main     | Electron 生命周期、原生窗口、权限和 IPC Handler  | Shared                               |
| Preload  | 用 `contextBridge` 把固定桌面能力映射到 IPC      | Shared                               |
| Renderer | React 渲染、交互、页面状态和前端逻辑             | Shared，及 `window.aside` 的公开类型 |
| Shared   | 无运行环境依赖的 IPC Channel、可序列化结构与类型 | Shared                               |

调用流为 `Renderer → window.aside → Preload → Main`。各层通过 Shared 对齐契约。Renderer 编译只包含 Preload 的公开类型声明，桥接的运行时代码单独打包。ESLint 对常规静态导入执行分层约束。各层内部按实际职责组织模块。

## 窗口和安全

- Main 创建单个原生窗口，窗口关闭后解绑该窗口的 IPC Handler。在 macOS 上可由应用激活事件重新建立窗口。未来的窗口管理需要允许多窗口独立渲染，业务对象的生命周期归业务层管理。
- BrowserWindow 关闭 Node 集成，启用上下文隔离和沙箱。Preload 编译为单文件 CommonJS 以适应 Electron 沙箱。窗口拦截页面导航、重定向及新窗口，默认拒绝 Web 权限。
- 开发环境仅监听 `127.0.0.1`。构建时生成生产 CSP，只允许本地脚本和样式并限制连接、嵌入和表单提交。开发 CSP 额外允许 Vite 热更新所需的内联脚本、样式和回环 WebSocket。
- 生产窗口加载 `out/renderer/index.html` 的本地文件，构建产物以 ASAR 归档分发。未来启用远程内容、文件访问或外链时，需在该能力所属的边界明确限制来源和权限。

## IPC 约定

- Channel 使用 `域:操作` 命名，请求响应使用 `invoke` / `handle`。例如 `app:get-version` 只返回当前应用版本，对应 `window.aside.getAppVersion()`。
- Handler 注册在拥有该能力的 Main 模块。注册和注销配对，同一 Channel 同时只有一个处理器。处理前验证发送窗口、顶层 Frame 和受信页面 URL，并对参数做运行时校验。
- Preload 以能力为单位提供类型明确的窄接口。只传可结构化克隆的数据，订阅 API 返回取消函数。引用或转发回调时，只传应用数据。

参考 [Electron 安全指南](https://www.electronjs.org/docs/latest/tutorial/security)。
