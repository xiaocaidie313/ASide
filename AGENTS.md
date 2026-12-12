# Aside 开发约束

- 修改前阅读相关实现、[架构说明](docs/architecture.md)和[开发规范](docs/conventions.md)，理解代码已有职责及调用方。
- 优先复用已有组件、类型、工具和基础设施。调整实现时同步移除已失效的旧代码，迁移期间的并行实现需有明确用途。
- 将修改限定在当前任务。根据实际需求引入依赖和抽象，在所属层修正设计问题，避免累积特殊分支和临时兼容层。
- 保持 Main、Preload、Renderer、Shared 的职责和依赖方向。基础 UI 使用 shadcn/ui、Tailwind 语义变量和 Lucide React。
- 重要架构变更同步更新文档。完成后运行 `pnpm typecheck`、`pnpm lint` 和必要的构建及运行验证，报告实际结果。保留检查规则，修复检查指出的问题。
