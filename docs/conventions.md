# 开发规范

## TypeScript 与模块

- 使用 `strict` 和明确的 IPC、公用 API 类型。以 `unknown` 接收边界数据，经运行时校验后缩小类型。内部逻辑优先用类型推导，复杂状态使用可辨识联合。
- 优先使用简单的模块和清晰的职责。状态、组件、类型和业务专用逻辑就近组织。公共模块只包含确实跨功能复用的能力，保持依赖单向。
- 普通模块用 `kebab-case`，React 组件和组件文件用 `PascalCase`，shadcn/ui 文件沿用生成命名。普通变量和函数用 `camelCase`，模块级常量用 `UPPER_SNAKE_CASE`。Hook 用 `use` 开头，事件处理用 `handle` 开头，布尔值用 `is`、`has`、`can` 或 `should` 等前缀。
- 注释记录非直观实现的原因、平台限制或架构取舍。异常在适当边界处理，区分用户提示和调试日志。日志省略敏感数据，资源注册与释放要配对。

## React 与界面

- 使用函数组件与 Hooks，优先局部状态。由现有状态计算派生数据，用户操作的副作用由相应事件处理。仅在同步外部系统、复用复杂逻辑或有明确性能依据时引入额外的 Hook 或缓存。
- 基础 UI 使用 `components/ui/` 下的 shadcn/ui 源码，优先通过已有属性、变体和组合扩展。使用 Lucide React 图标，保留原生键盘操作和可见焦点。
- 在 `src/renderer/src/styles/globals.css` 集中维护明暗主题的语义色、系统字体、圆角和基础阴影。主题跟随系统配色，字阶与间距使用 Tailwind 的统一比例。业务组件使用 `bg-background`、`text-muted-foreground` 等语义工具类，动态坐标和尺寸可用运行时样式。
- 界面以个人思考内容为主体。使用自然留白、克制的层次和清晰的字号，按内容需要使用容器和边框。

## 验证

功能修改后运行 `pnpm typecheck`、`pnpm lint` 和 `pnpm format:check`。构建、IPC、窗口或样式发生变化时，运行 `pnpm build` 并在 Electron 中验证受影响路径。更改打包配置时，验证当前平台的产物能启动。
