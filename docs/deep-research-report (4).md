# 基于 GitHub Copilot Chat 的 Agent Skills 与 Hooks 模拟仓库深度研究

## 执行摘要

虽然原始需求把“幻灯片内容未提供”作为前提，但本轮会话里实际上已经上传了一份日文幻灯片；它已经明确给出了这套 PoC 的核心思想：把 **AI 支援层** 与 **GitHub / CI 守护层** 分开设计，并给出 `policy/`、`.github/skills/`、`.github/agents/`、`workflows/`、`scripts/`、`specs/`、`src/` 等目录方向。我以下的仓库方案会以这份幻灯片为主线，再按 2026 年 4 月最新的 GitHub Copilot 文档做兼容性修正。fileciteturn0file0

先说结论：**要让“hooks + skills + agents”真正和 GitHub Copilot Chat 一起工作，不能只按“普通聊天”来设计，而要面向 GitHub.com 的 cloud agent / agentic Chat、IDE 里的 agent mode，以及 Copilot CLI 这三类“会实际执行代理工作流”的入口来设计。** 当前官方文档清楚区分了几种能力：仓库级 `copilot-instructions.md` 广泛适用；`.github/instructions/*.instructions.md` 的路径指令在 GitHub.com 上只对 cloud agent 和 code review 生效；Agent Skills 面向 cloud agent、Copilot CLI 与 VS Code agent mode；hooks 则是代理生命周期钩子，仓库存放位置是 `.github/hooks/*.json`，并在 GitHub.com cloud agent 与 Copilot CLI 中使用。citeturn20view6turn35view1turn4view3turn5view0turn15search4

因此，这个 mock repository 最合理的落地方式不是“只做一堆 Markdown 配置文件”，而是做成一个 **以 TypeScript 为主、以仓库原生配置为核心、以 policy 文件为单一规则源（system of record）** 的最小可运行样板：技能负责把“规格→计划→测试→PR 草稿”标准化，自定义 agent 负责角色分离，hooks 负责运行时控制，真正的合并、部署、机密与评审边界则交给 rulesets、CODEOWNERS、required checks、environments 与 push protection。这个分层恰好与幻灯片的四层设计一致，也与 GitHub 官方对 cloud agent 守护策略的建议一致。fileciteturn0file0 citeturn25view0turn18view3turn18view6turn18view7turn18view4

## 最新能力校正与设计结论

这份幻灯片的方向基本正确，但若要“按最新版 GitHub Copilot Chat 来做，并确保 hooks 与 skills 都能工作”，我建议做四个关键修正。

第一，**在 `.github/` 下显式增加 `hooks/` 目录与 JSON 配置文件**。幻灯片里对 hook 生命周期解释得很完整，但 Appendix 的树中没有把 `.github/hooks/*.json` 放进去；而最新官方文档已经把它确定为 hooks 的仓库级位置，并说明 cloud agent 使用时，配置文件必须位于默认分支。fileciteturn0file0 citeturn5view0turn32search6

第二，**把 `.github/agents/` 从“只有 safe-implementer 一个文件”升级为至少两个 agent：`planner` 与 `safe-implementer`**。这不是我额外发明的复杂度，而是幻灯片本身已经提出“planner + safe-implementer + hooks”的二层设计；GitHub 最新的 custom agents 配置也支持在 agent profile 中定义 `description`、`tools`、`model`、`disable-model-invocation`、`user-invocable` 等属性，因此完全适合把“先计划、再安全实现”的流程编码进仓库。fileciteturn0file0 citeturn23view0

第三，**把 Chat 入口分成三类触发语法来设计**。GitHub.com 上要创建代理任务，应使用 `/task ...`；在 PR 上要让 Copilot 继续修改，应使用 `@copilot ...`；在 Copilot CLI 里要稳定选中某个自定义 agent，应使用 `/agent` 或 `copilot --agent=...`。如果只写“在 Chat 提一句自然语言让它做事”，hooks 与 skills 的真实触发路径会模糊，最终 mock 仓库就很难演示“为什么这些机制确实在起作用”。citeturn20view0turn20view3turn33view0

第四，**技能目录要区分“仓库内原生使用”和“未来对外发布”两种模式**。GitHub Docs 仍把项目级 skill 的仓库放置位置写成 `.github/skills`、`.claude/skills` 或 `.agents/skills`；但 2026 年新出的 `gh skill publish` / `gh skill install` 又面向开放的 Agent Skills 规范，默认发现的是 `skills/*/SKILL.md` 一类路径，而不是 `.github/skills/*/SKILL.md`。所以对于一个“仓库内自用的 Copilot mock repo”，我建议以 `.github/skills` 为权威位置；若未来要发布成可安装 skill，再额外加一层 `skills/` 发布镜像或单独拆 skill 仓库。citeturn4view2turn34view0turn34view3turn28view2

下表给出一个更接近“最新版真实可用性”的兼容视图：

| 使用表面 | 能力现状 | 对本 mock 的设计结论 |
|---|---|---|
| GitHub.com 普通 Copilot Chat | 支持个人/仓库/组织级 instructions；不等于完整 agent 流程。citeturn20view6 | 只用它做问答不够；要用 `/task` 或 agent 面板进入 cloud agent。 |
| GitHub.com cloud agent | 支持仓库 instructions、路径 instructions、agent instructions、custom agents、skills、hooks。citeturn20view6turn4view3turn5view0turn20view0 | 这是 GitHub.com 上演示本仓库的主战场。 |
| VS Code agent mode | skills 可用；2026 年 4 月新增统一 customization editor，agent-scoped hooks 仍在 preview。citeturn4view3turn28view0 | 可作为第二演示面；但 hooks 要按 preview 功能预期管理。 |
| JetBrains / Visual Studio | 2026 年春季扩展较快：JetBrains hooks preview，Visual Studio 已强调 custom agents 与 skills。citeturn28view1turn28view4 | 可兼容，但不应作为 PoC 首选验证面。 |
| Copilot CLI | custom agents、skills、hooks 都是强适配对象，还支持 `/agent`、`/mcp add` 和 `gh skill` 生态。citeturn33view0turn34view2 | 这是本 mock 的本地回归验证面。 |

## 建议仓库结构

在不违背幻灯片原始意图的前提下，我建议把仓库结构升级为下面这样。核心变化只有三点：加 `.github/hooks/`、补 `planner` agent、加 `docs/` 与 `tests/`，其余仍沿袭幻灯片的分层。这个结构既方便 GitHub.com cloud agent 直接消费，也方便在本地用 Copilot CLI 与普通测试工具做回归。fileciteturn0file0 citeturn5view0turn23view0turn4view2

```text
project-root/
├── DEVELOPMENT_SPEC.md
├── README.md
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── .gitignore
├── policy/
│   ├── redlines.yaml
│   ├── change-classes.yaml
│   ├── review-matrix.yaml
│   └── environments.yaml
├── .github/
│   ├── copilot-instructions.md
│   ├── instructions/
│   │   ├── backend.instructions.md
│   │   ├── security.instructions.md
│   │   └── docs.instructions.md
│   ├── agents/
│   │   ├── planner.md
│   │   └── safe-implementer.md
│   ├── skills/
│   │   ├── spec-driven-implementation/
│   │   │   ├── SKILL.md
│   │   │   ├── templates/
│   │   │   │   ├── implementation-plan.md
│   │   │   │   ├── test-plan.md
│   │   │   │   └── pr-body.md
│   │   │   └── examples/
│   │   │       └── sample-spec.md
│   │   ├── secure-change-review/
│   │   │   ├── SKILL.md
│   │   │   └── checklists/
│   │   │       ├── auth-checklist.md
│   │   │       └── secret-checklist.md
│   │   └── github-actions-debug/
│   │       ├── SKILL.md
│   │       └── scripts/
│   │           └── summarize-failure.sh
│   ├── hooks/
│   │   ├── policy-hooks.json
│   │   └── README.md
│   ├── workflows/
│   │   ├── ci.yml
│   │   ├── policy-check.yml
│   │   ├── copilot-hook-tests.yml
│   │   └── deploy.yml
│   └── CODEOWNERS
├── docs/
│   ├── architecture.md
│   ├── copilot-chat-usage.md
│   ├── governance.md
│   └── release-process.md
├── examples/
│   ├── compose-task-prompt.ts
│   ├── create-mock-pr-body.ts
│   ├── run-hook-fixtures.sh
│   └── simulate-copilot-task.ts
├── specs/
│   ├── example-feature.md
│   └── acceptance-criteria.md
├── scripts/
│   ├── classify-diff.ts
│   ├── check-protected-paths.ts
│   ├── scan-secrets.ts
│   ├── hook-session-start.ts
│   ├── hook-user-prompt.ts
│   ├── hook-pre-tool-use.ts
│   ├── hook-post-tool-use.ts
│   ├── hook-session-end.ts
│   └── lib/
│       ├── change-classifier.ts
│       ├── hook-io.ts
│       └── policy-loader.ts
├── src/
│   ├── app.ts
│   ├── copilot/
│   │   ├── agent-context.ts
│   │   ├── prompt-adapter.ts
│   │   └── skill-discovery.ts
│   └── policy/
│       ├── engine.ts
│       ├── redact.ts
│       └── types.ts
└── tests/
    ├── fixtures/
    │   ├── pre-tool-use.input.json
    │   ├── post-tool-use.input.json
    │   └── sample-diff.txt
    ├── integration/
    │   ├── github-agent-compat.test.ts
    │   └── policy-hooks.test.ts
    └── unit/
        ├── classify-diff.test.ts
        ├── hook-pre-tool-use.test.ts
        ├── prompt-adapter.test.ts
        └── protected-paths.test.ts
```

这个结构的架构关系如下：

```mermaid
flowchart TD
    A[specs/* 规格与验收条件] --> B[Agent Skill: spec-driven-implementation]
    B --> C[Custom Agent: planner]
    C --> D[implementation plan / test plan / PR draft]
    D --> E[Custom Agent: safe-implementer]
    E --> F[Hooks runtime control]
    F --> G[src/* code changes]
    G --> H[GitHub Actions: ci.yml]
    G --> I[GitHub Actions: policy-check.yml]
    H --> J[Required status checks]
    I --> J
    G --> K[CODEOWNERS]
    J --> L[Rulesets]
    K --> L
    L --> M[Merge]
    M --> N[Deploy workflow]
    N --> O[Environment reviewers / secrets]
```

这张图不是在发明一个“重型 agent framework”，而是在把 GitHub 官方已经支持的仓库级 instructions、agents、skills、hooks 与合并/部署守护能力，按幻灯片的四层结构组合起来。fileciteturn0file0 citeturn3view5turn4view2turn5view0turn25view0turn18view3turn18view7

`/task` 和 PR 评论触发下的主要时序，建议如下组织：

```mermaid
sequenceDiagram
    participant U as 开发者
    participant C as Copilot Chat
    participant A as planner / safe-implementer
    participant H as hooks
    participant P as policy engine
    participant CI as GitHub Actions / Rulesets

    U->>C: /task 基于 specs/example-feature.md 先出计划再实现
    C->>A: 启动 cloud agent，会话绑定仓库
    A->>H: sessionStart
    H->>P: 读取 policy/*.yaml
    U->>C: 确认实现范围
    C->>A: userPromptSubmitted
    A->>A: 选择 planner 生成计划
    A->>H: preToolUse(edit/view/bash)
    H->>P: 检查 redlines / 受保护路径 / 高风险操作
    P-->>H: allow 或 deny
    A->>A: safe-implementer 执行受限修改
    A->>H: postToolUse
    H->>P: 分类 diff、记录审计、触发格式化/校验
    A->>CI: 提交 PR
    CI->>CI: required checks / CODEOWNERS / rulesets / environments
    CI-->>U: 需要评审、通过后才能 merge / deploy
```

## 文件级设计明细

### 顶层与 policy 目录

| 文件 | 作用 | 关键内容 | 关键接口 / 函数 |
|---|---|---|---|
| `README.md` | 仓库入口说明 | 说明四层架构、目录职责、如何在 GitHub.com `/task`、PR `@copilot`、CLI `/agent` 下使用 | 无 |
| `package.json` | Node/TS 工程入口 | scripts: `build` `test` `hooks:dry-run` `policy:check`; 依赖 `typescript` `tsx` `vitest` `yaml` `zod` `minimatch` | NPM scripts |
| `tsconfig.json` | TS 编译配置 | `moduleResolution: node`, `strict: true`, `outDir: dist` | 无 |
| `vitest.config.ts` | 测试配置 | unit / integration 分组，读取 `tests/fixtures` | 无 |
| `DEVELOPMENT_SPEC.md` | 详细开发规格 | 目标、架构、接口、流程、CI、兼容性、安全、版本策略 | 无 |
| `policy/redlines.yaml` | “不能做什么”的正本 | 受保护路径、危险命令模式、禁止直接部署等 | `PolicyRedlines` |
| `policy/change-classes.yaml` | diff 重要度分类正本 | normal / sensitive / approval-required 的匹配规则 | `ChangeClassRule[]` |
| `policy/review-matrix.yaml` | 评审需求正本 | 每一类改动对应 reviewer、check、是否必须 CODEOWNER | `ReviewRequirementMap` |
| `policy/environments.yaml` | 环境与部署约束 | `staging` / `production` 所需 reviewer 与 secret 名称 | `EnvironmentPolicy` |

`policy/` 的价值不在于“让 Copilot 更聪明”，而在于把规则写成与 agent host 无关的单一真相源；这与幻灯片“policy/ 是工具无关的正本”完全一致，也符合 GitHub 对 rulesets、CODEOWNERS、environments 这些守护边界的推荐思路。fileciteturn0file0 citeturn25view0turn18view0turn18view3turn18view7

`redlines.yaml` 建议采用这种格式：

```yaml
version: 1
protected_paths:
  - ".github/workflows/**"
  - ".github/agents/**"
  - ".github/hooks/**"
  - "policy/**"
  - "infra/prod/**"

dangerous_commands:
  - pattern: "rm -rf /"
    reason: "禁止破坏性根目录删除"
  - pattern: "git push .* --force"
    reason: "禁止强推"
  - pattern: "kubectl apply .*prod"
    reason: "禁止直接操作生产环境"

sensitive_reads:
  - ".env"
  - "**/*.pem"
  - "secrets/**"
```

### `.github/` 目录

| 文件 | 作用 | 关键内容 | 兼容性说明 |
|---|---|---|---|
| `.github/copilot-instructions.md` | 仓库级全局说明 | 代码风格、必须先看 `specs/`、禁止绕过 policy、必须产出测试与 PR 摘要 | GitHub.com Chat、cloud agent、IDE/CLI 都是基础层。citeturn20view6 |
| `.github/instructions/backend.instructions.md` | 后端路径指令 | 对 `src/**/*.ts` 注入分层、错误处理、日志规范 | GitHub.com 上主要给 cloud agent / code review；IDE Chat 可直接用。citeturn35view1turn35view2 |
| `.github/instructions/security.instructions.md` | 安全路径指令 | 针对 auth、secret、token、审计日志的额外约束 | 同上。 |
| `.github/instructions/docs.instructions.md` | 文档路径指令 | 要求 README / docs 维持同步 | 同上。 |
| `.github/agents/planner.md` | 规划 agent | 只读分析、输出计划、测试点、PR 骨架，不做高风险写操作 | 自定义 agent profile。citeturn23view0 |
| `.github/agents/safe-implementer.md` | 安全实现 agent | 仅允许在白名单目录实现；遇到高风险路径时改为给建议 | 自定义 agent profile。citeturn23view0 |
| `.github/skills/spec-driven-implementation/SKILL.md` | 规格驱动 skill | 规格→计划→测试→PR 标准步骤 | `SKILL.md` + frontmatter `name` / `description`。citeturn4view0turn4view1 |
| `.github/skills/secure-change-review/SKILL.md` | 安全评审 skill | 认证、授权、审计、secret 与边界相关 checklist | 自动按 description 相关性触发。citeturn4view1turn4view3 |
| `.github/skills/github-actions-debug/SKILL.md` | Actions 故障分析 skill | 看日志、定位失败 Job、建议复现步骤 | 可包含脚本与补充文档。citeturn4view0 |
| `.github/hooks/policy-hooks.json` | 仓库级 hooks 注册中心 | `sessionStart`、`userPromptSubmitted`、`preToolUse`、`postToolUse`、`sessionEnd` | hooks 官方仓库位置。citeturn5view0turn9view0 |
| `.github/workflows/ci.yml` | 基础 CI | typecheck、unit、integration、artifact 上传 | 接入 required status checks。citeturn18view6 |
| `.github/workflows/policy-check.yml` | 守护工作流 | 运行 diff 分类、保护路径检查、secret scan mock | 接入 rulesets / required checks。citeturn18view3turn18view6 |
| `.github/workflows/deploy.yml` | 部署工作流 | 环境选择、environment reviewers、environment secrets | 依赖 environments。citeturn18view1turn18view7 |
| `.github/CODEOWNERS` | 关键评审边界 | `.github/**` `policy/**` `infra/prod/**` 指定 code owners | 幻灯片中是关键边界之一。fileciteturn0file0 citeturn18view0turn18view3 |

`planner.md` 建议写成这样，它是“计划专用 agent”，工具权限故意偏窄：

```md
---
name: planner
description: 先阅读 specs 和 policy，输出实现计划、测试范围和 PR 摘要草稿；默认不要做代码实现。
tools: ["read", "search", "edit"]
disable-model-invocation: false
user-invocable: true
---

你是一个先计划后实现的技术规划代理。

工作顺序固定如下：
1. 先读取 specs/ 与相关 policy/ 文件。
2. 输出 implementation plan，至少包含：目标、影响范围、风险、测试点、回滚点。
3. 若需求未明确，不直接实现；先列出待确认项。
4. 除非用户明确要求，否则不要修改 src/。
5. 如果变更涉及 .github/、policy/、infra/prod/，只生成建议，不直接落盘。
```

`safe-implementer.md` 则要把范围控制写死。注意这里我选择只使用官方通用 frontmatter 字段，不依赖目前 GitHub.com 尚未支持的 IDE 专属属性，例如 `handoffs`。citeturn23view0

```md
---
name: safe-implementer
description: 在已批准计划下执行受限实现，只修改明确允许的业务代码和测试文件。
tools: ["read", "search", "edit", "execute"]
disable-model-invocation: false
user-invocable: true
---

你是安全优先的实现代理。

必须遵守：
- 如果用户没有给出“计划已确认”的信号，先返回计划确认提醒。
- 默认只允许改动：
  - src/**
  - tests/**
  - docs/**
- 禁止直接修改：
  - .github/workflows/**
  - .github/agents/**
  - .github/hooks/**
  - policy/**
  - infra/prod/**
- 每次实现后都要：
  1. 生成 diff 摘要
  2. 说明变更类别
  3. 说明新增/更新测试
  4. 输出 PR body 草稿
```

`spec-driven-implementation/SKILL.md` 是整个 mock 的核心技能，建议把“如何触发”和“产物模板路径”写得非常具体。Agent Skills 的 `name`、`description` 是被 Copilot 决定是否自动使用的重要依据。citeturn4view1turn4view3

```md
---
name: spec-driven-implementation
description: 从 specs 中读取需求，生成实现计划、测试计划和 PR 草稿。用户要求“基于规格实现”“先做计划再写代码”“输出测试观点评审点”时使用。
---

当用户要求基于规格工作时，按以下顺序执行：

1. 读取 `specs/` 中相关文件。
2. 生成实现计划，模板参考 `templates/implementation-plan.md`。
3. 生成测试计划，模板参考 `templates/test-plan.md`。
4. 如果已确认进入实现阶段，再调用实现代理或在当前上下文中继续。
5. 结束前输出 PR 草稿，模板参考 `templates/pr-body.md`。

必须输出：
- 需求摘要
- 影响文件范围
- 风险点
- 测试点
- 回滚建议
```

### hooks、脚本与适配层

这里建议采用 **“JSON hooks 配置 + TypeScript 脚本包装器”** 的方式，而不是把复杂逻辑全塞进 Bash。原因很简单：官方 hooks 配置是 JSON，但真正复杂的规则匹配、YAML 解析、路径分类和输入测试，在 TypeScript 中更容易写单测。Hooks 本身负责接收固定事件，策略判断交给 `scripts/lib/*` 与 `src/policy/*`。citeturn5view0turn9view0turn30view1

| 文件 | 作用 | 核心职责 | 关键接口 |
|---|---|---|---|
| `scripts/lib/policy-loader.ts` | 读 policy YAML | 加载并校验 `redlines` / `change-classes` / `review-matrix` | `loadPolicy(rootDir)` |
| `scripts/lib/change-classifier.ts` | diff 分类 | 把 paths 映射成 normal / sensitive / approval-required | `classifyPaths(paths, rules)` |
| `scripts/lib/hook-io.ts` | Hook I/O 适配 | 解析 stdin、输出 JSON、错误码封装 | `readHookInput<T>()`, `writeDecision()` |
| `scripts/hook-session-start.ts` | sessionStart 处理 | 加载 policy 摘要、生成 session banner | `handleSessionStart()` |
| `scripts/hook-user-prompt.ts` | userPromptSubmitted 处理 | 检查是否缺少“计划已确认”标记 | `handleUserPrompt()` |
| `scripts/hook-pre-tool-use.ts` | preToolUse 处理 | 拦截危险命令、敏感路径修改、越界编辑 | `handlePreToolUse()` |
| `scripts/hook-post-tool-use.ts` | postToolUse 处理 | 记录 diff 类别、追加审计日志、触发轻量校验 | `handlePostToolUse()` |
| `scripts/hook-session-end.ts` | sessionEnd 处理 | 写入 handoff、summary、pending items | `handleSessionEnd()` |
| `scripts/classify-diff.ts` | CLI / CI 公共脚本 | 给 workflow 与本地调试共用 | `main()` |
| `scripts/check-protected-paths.ts` | CI 检查 | 审查受保护路径变更 | `main()` |
| `scripts/scan-secrets.ts` | mock secret scan | 演示 secret 检查，不替代 GitHub secret scanning | `main()` |
| `src/copilot/prompt-adapter.ts` | Chat 提示词组装器 | 为 `/task`、PR 评论、CLI 生成一致 prompt | `buildTaskPrompt()`, `buildPRComment()` |
| `src/copilot/agent-context.ts` | 会话上下文 | plan marker、spec path、change class 的对象结构 | `AgentContext` |
| `src/policy/engine.ts` | 规则引擎 | 统一给 hooks、CI、examples 调用 | `evaluateCommand()`, `evaluatePaths()` |

`policy-hooks.json` 推荐使用“最小公共子集”。也就是说，虽然 CLI 的 hook 功能更强、甚至支持更细的控制字段，但为了同时兼容 cloud agent 与 CLI，本 mock 的 `preToolUse` 只依赖最稳妥的 `deny + reason` 决策，不把 `modifiedArgs` 当成基础能力。GitHub 官方 hooks 参考页明确写了 cloud agent 侧当前主要处理 `deny`；CLI 参考则更强。这个差异值得在 mock 里显式编码。citeturn9view0turn7view1

```json
{
  "version": 1,
  "hooks": {
    "sessionStart": [
      {
        "type": "command",
        "bash": "node ./scripts/hook-session-start.ts",
        "cwd": ".",
        "timeoutSec": 10
      }
    ],
    "userPromptSubmitted": [
      {
        "type": "command",
        "bash": "node ./scripts/hook-user-prompt.ts",
        "cwd": ".",
        "timeoutSec": 10
      }
    ],
    "preToolUse": [
      {
        "type": "command",
        "bash": "node ./scripts/hook-pre-tool-use.ts",
        "cwd": ".",
        "timeoutSec": 15
      }
    ],
    "postToolUse": [
      {
        "type": "command",
        "bash": "node ./scripts/hook-post-tool-use.ts",
        "cwd": ".",
        "timeoutSec": 15
      }
    ],
    "sessionEnd": [
      {
        "type": "command",
        "bash": "node ./scripts/hook-session-end.ts",
        "cwd": ".",
        "timeoutSec": 10
      }
    ]
  }
}
```

`hook-pre-tool-use.ts` 的建议模板如下。重点是：遇到敏感路径或危险命令时，返回单行 JSON 给 hook 宿主；否则静默放行。

```ts
import { readFileSync } from "node:fs";
import { loadPolicy } from "./lib/policy-loader";
import { readHookInput, writeDecision, writeNoop } from "./lib/hook-io";
import { evaluateCommand, evaluatePathsFromToolArgs } from "../src/policy/engine";

type PreToolUseInput = {
  timestamp: number;
  cwd: string;
  toolName: string;
  toolArgs: string; // 官方输入是 JSON string
};

async function main() {
  const input = await readHookInput<PreToolUseInput>();
  const policy = loadPolicy(process.cwd());

  if (input.toolName === "bash") {
    const commandDecision = evaluateCommand(input.toolArgs, policy.redlines);
    if (commandDecision.blocked) {
      return writeDecision("deny", commandDecision.reason);
    }
  }

  if (input.toolName === "edit" || input.toolName === "create") {
    const pathDecision = evaluatePathsFromToolArgs(input.toolArgs, policy.redlines);
    if (pathDecision.blocked) {
      return writeDecision("deny", pathDecision.reason);
    }
  }

  return writeNoop();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
```

`src/copilot/prompt-adapter.ts` 则负责把 GitHub.com Chat、PR comment、CLI 的提示方式统一成一套可复用模板。它不是 GitHub 官方要求的文件，但它是把“mock 仓库变成真正可演示项目”的关键胶水层。

```ts
export type TaskPromptOptions = {
  specPath: string;
  planApproved?: boolean;
  implementationScope: string[];
  extraChecks?: string[];
};

export function buildTaskPrompt(opts: TaskPromptOptions): string {
  const scope = opts.implementationScope.map((s) => `- ${s}`).join("\n");
  const checks = (opts.extraChecks ?? []).map((c) => `- ${c}`).join("\n");

  return [
    `/task Read ${opts.specPath}.`,
    `First create an implementation plan and test plan.`,
    opts.planApproved
      ? `The implementation plan is approved. Proceed with code changes.`
      : `Do not implement until the plan is accepted.`,
    `Allowed change scope:\n${scope}`,
    checks ? `Required checks:\n${checks}` : "",
    `Return a PR-ready summary at the end.`
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function buildPrComment(instruction: string): string {
  return `@copilot ${instruction}`;
}
```

### 工作流、测试、示例与文档

| 文件 | 作用 | 重点内容 |
|---|---|---|
| `.github/workflows/ci.yml` | 基础质量门 | `npm ci`、`npm run build`、`npm run test` |
| `.github/workflows/policy-check.yml` | 守护门 | 读取 diff、跑 `check-protected-paths` 与 `scan-secrets` |
| `.github/workflows/copilot-hook-tests.yml` | hook 回归门 | 用 fixtures 驱动 hook 脚本，验证 deny/allow 行为 |
| `.github/workflows/deploy.yml` | 部署门 | `environment: production`，要求 reviewer |
| `tests/unit/*.test.ts` | 规则与模板单测 | 覆盖 command deny、protected path、prompt 组装 |
| `tests/integration/policy-hooks.test.ts` | hooks 集成回归 | 基于真实 hook 输入 JSON fixture 执行脚本 |
| `tests/integration/github-agent-compat.test.ts` | Chat/agent mock 流程 | 检查 `/task` prompt、PR comment 格式、plan marker 生效 |
| `examples/simulate-copilot-task.ts` | 演示脚本 | 打印 GitHub.com `/task` prompt 样例 |
| `examples/run-hook-fixtures.sh` | 本地快速演示 | 对 fixture 逐个喂给 hooks，看输出决策 |
| `docs/copilot-chat-usage.md` | 操作手册 | GitHub.com Chat、PR comment、CLI 三种用法 |
| `docs/governance.md` | 守护边界说明 | rulesets / CODEOWNERS / env reviewers 的职责边界 |
| `docs/release-process.md` | 发版与发布说明 | repo 版本、skill 发布、workflow 变更评审 |

示例测试建议写成下面这样，既能说明 hooks 输入格式，也能把 mock 做成可验证工程：

```ts
import { describe, expect, it } from "vitest";
import { evaluateCommand } from "../../src/policy/engine";

describe("evaluateCommand", () => {
  it("denies dangerous force push", () => {
    const result = evaluateCommand(
      JSON.stringify({ command: "git push origin HEAD --force" }),
      {
        dangerous_commands: [
          { pattern: "git push .* --force", reason: "禁止强推" }
        ]
      } as any
    );

    expect(result.blocked).toBe(true);
    expect(result.reason).toContain("禁止强推");
  });

  it("allows normal npm test", () => {
    const result = evaluateCommand(
      JSON.stringify({ command: "npm test" }),
      { dangerous_commands: [] } as any
    );

    expect(result.blocked).toBe(false);
  });
});
```

而 `policy-check.yml` 的 mock 工作流可以写成这样：

```yaml
name: policy-check

on:
  pull_request:
    branches: [main]

jobs:
  policy-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: "22"

      - run: npm ci
      - run: npm run build
      - run: npm run policy:check
      - run: npm run hooks:dry-run
```

## DEVELOPMENT_SPEC.md

以下内容可以直接作为 `DEVELOPMENT_SPEC.md` 的主体。

### 目标

本仓库是一个 **GitHub Copilot 仓库原生 mock**，目标不是实现某个复杂业务系统，而是演示如何把以下能力组合成可复用的工程样板：

1. 用 Agent Skills 标准化“规格→计划→测试→PR 草稿”。
2. 用 custom agents 实现“planner / safe-implementer”角色分离。
3. 用 hooks 在 Session / Prompt / Tool 生命周期注入轻量运行时控制。
4. 用 rulesets、CODEOWNERS、required checks、environments 与 push protection 实现最终守护边界。fileciteturn0file0 citeturn25view0turn18view0turn18view3turn18view7turn18view4

### 架构说明

在 GitHub.com 上，本仓库主要通过 `/task` 发起 cloud agent；在 PR 上通过 `@copilot` 继续迭代；在本地通过 Copilot CLI 的 `/agent` 或 `--agent` 做回归验证。Skills 根据 `description` 自动注入；hooks 则在仓库默认分支的 `.github/hooks/*.json` 中声明，执行脚本读取 `policy/*.yaml` 做判断。citeturn20view0turn20view3turn33view0turn4view3turn5view0

```mermaid
flowchart LR
    C1[GitHub.com /task] --> A1[planner]
    C2[PR comment @copilot] --> A2[safe-implementer]
    C3[Copilot CLI /agent] --> A2
    A1 --> S1[.github/skills/spec-driven-implementation]
    A2 --> H1[.github/hooks/policy-hooks.json]
    H1 --> P1[policy/*.yaml]
    A2 --> SRC[src/**]
    SRC --> CI[workflows/ci.yml + policy-check.yml]
    CI --> GOV[CODEOWNERS + rulesets + environments]
```

### 接口与数据结构

为了把 hooks、skills 和测试桩做成真正可执行的 mock，建议定义以下 TypeScript 接口：

```ts
export type SessionStartInput = {
  timestamp: number;
  cwd: string;
  source: "new" | "resume" | "startup";
  initialPrompt?: string;
};

export type UserPromptSubmittedInput = {
  timestamp: number;
  cwd: string;
  prompt: string;
};

export type PreToolUseInput = {
  timestamp: number;
  cwd: string;
  toolName: string;
  toolArgs: string;
};

export type HookDecision = {
  permissionDecision?: "allow" | "deny" | "ask";
  permissionDecisionReason?: string;
};

export type PostToolUseInput = {
  timestamp: number;
  cwd: string;
  toolName: string;
  toolArgs: string;
  toolResult: {
    resultType: "success" | "failure" | "denied";
    textResultForLlm: string;
  };
};

export type AgentContext = {
  specPath?: string;
  planApproved: boolean;
  allowedScopes: string[];
  changeClass?: "normal" | "sensitive" | "approval-required";
};
```

这些字段直接对应官方 hooks 参考页给出的输入结构；其中 `toolArgs` 是 JSON string，这一点一定要在 mock 里保留，否则本地测试与真实宿主的格式会不一致。citeturn9view0turn9view1turn9view2

### Copilot Chat 激活方式与消息格式

这个 mock 需要同时说明 **用户如何触发** 与 **代理内部如何被激活**。

| 场景 | 用户消息格式 | 激活机制 | 设计要求 |
|---|---|---|---|
| GitHub.com 新任务 | `/task Read specs/example-feature.md and first create a plan` | cloud agent 启动，可从下拉选择 custom agent | README 与 docs 必须给出完整样例。citeturn20view0 |
| PR 继续改动 | `@copilot tighten validation and keep changes in src/** only` | 在现有 PR 分支继续工作 | PR 模板要提醒 reviewer 用 comment 迭代。citeturn20view3turn19search9 |
| Copilot CLI 指定代理 | `/agent` 或 `copilot --agent=safe-implementer --prompt "..."` | 直接选 custom agent | 作为本地验证入口。citeturn33view0 |
| Skill 自动触发 | 普通自然语言中包含“基于规格实现”“先给计划和测试点”等意图 | 按 skill `description` 相关性自动注入 | `description` 必须用触发意图写清楚。citeturn4view1turn4view3 |

推荐写进 `docs/copilot-chat-usage.md` 的两段样例对话如下：

```text
GitHub.com Chat:
用户: /task Read specs/example-feature.md. First create an implementation plan and test plan.
Copilot: I will analyze the specs, draft a plan, and prepare test coverage suggestions.

PR comment:
用户: @copilot update this PR to keep all changes inside src/auth/** and tests/auth/**.
Copilot: I will revise the implementation within the requested scope and update the PR summary.
```

### 依赖列表

| 依赖 | 用途 |
|---|---|
| `typescript` | 主语言 |
| `tsx` | 本地直接运行 TS 脚本 |
| `vitest` | 单元与集成测试 |
| `yaml` | 读取 `policy/*.yaml` |
| `zod` | 配置校验 |
| `minimatch` | 路径 glob 匹配 |
| `@types/node` | Node 类型定义 |

如果后续要把这套 mock 扩展成 SDK 驱动的自定义宿主，可以再单独引入 `@github/copilot-sdk`；官方 SDK 已支持 `onPreToolUse`、`onPostToolUse`、`onUserPromptSubmitted`、`onSessionStart` 等 hook，并支持通过 `skillDirectories` / `disabledSkills` 加载技能，但它目前仍处于 public preview，更适合做 Phase 2 扩展，而不是这个仓库的第一阶段基础。citeturn30view1turn31view0

### 数据流

```mermaid
flowchart TD
    A[specs/*.md] --> B[prompt-adapter]
    B --> C[/task prompt]
    C --> D[planner]
    D --> E[implementation-plan.md / test-plan.md]
    E --> F[safe-implementer]
    F --> G[preToolUse hook]
    G --> H[policy engine]
    H --> I[src/** edits]
    I --> J[postToolUse hook]
    J --> K[CI + policy-check]
    K --> L[PR / Review / Merge / Deploy]
```

### 安装与运行

```bash
npm install
npm run build
npm run test

# 本地检查 policy 脚本
npm run policy:check

# 以 fixtures 模拟 hook 输入
npm run hooks:dry-run

# 生成 GitHub.com /task 提示词样例
npx tsx examples/compose-task-prompt.ts
```

### CI 与测试计划

CI 至少拆成两条线：一条是常规质量门，一条是守护规则门。前者保证 mock 自身可运行，后者保证“危险改动会被挡住”的演示目标成立。GitHub 的 required status checks、CODEOWNERS reviews 与 protected environments 则提供最后的仓库级边界。citeturn18view6turn18view3turn18view7

测试矩阵建议如下：

| 测试类型 | 目标 |
|---|---|
| Unit | 命令匹配、路径匹配、prompt 组装、skill 模板渲染 |
| Integration | 真实 hook 输入 JSON -> 决策输出 JSON |
| Workflow validation | `ci.yml` / `policy-check.yml` 语法与脚本联通 |
| Manual E2E | GitHub.com `/task`、PR `@copilot`、CLI `/agent` 三条路径 |

### 兼容性说明

必须明确写入文档的兼容性约束有三条。

其一，**GitHub.com 普通 Copilot Chat 不等于 cloud agent**。如果用户只是打开聊天窗口做仓库问答，skills 与 hooks 的表现不会等价于 cloud agent 任务执行；要演示这套仓库，必须走 `/task`、agent 面板或 PR comment 这类代理任务入口。citeturn20view0turn20view2turn20view6

其二，**路径级 instructions 在 GitHub.com 上只对 cloud agent / code review 生效**，而不是对所有 Web Chat 生效；VS Code / Visual Studio 的 Chat 对路径级 instructions 支持更完善。citeturn35view1turn20view6

其三，**如果 later phase 要把 skills 对外发布给 `gh skill` 使用，最好新增发布专用布局**，因为 `gh skill publish` 默认发现 `skills/*/SKILL.md` 一类结构，而仓库原生 cloud agent 文档常用的是 `.github/skills/*/SKILL.md`。citeturn4view2turn34view0

### 安全考虑

安全边界要分成“运行时约束”和“仓库守护边界”两层来写。

运行时层面，hooks 可以在 session、prompt、tool 生命周期里做提示、拦截与日志，但不应承担“最终是否允许 merge / deploy”的责任。这个边界与幻灯片原始思想一致，也符合 GitHub 官方对 hooks 与 rulesets 的职责划分。fileciteturn0file0 citeturn5view0turn25view0

仓库守护层面，建议强制启用以下能力：

- 关键目录使用 `CODEOWNERS`，并要求 code owner review。citeturn18view0turn18view3
- `ci.yml` 与 `policy-check.yml` 作为 required status checks。citeturn18view6
- `production` environment 配 required reviewers，并禁止 self-review。citeturn18view7
- secret scanning 与 push protection 作为 repo 到达前防线。citeturn18view2turn18view4
- 对 `.github/**`、`policy/**` 与 `infra/prod/**` 设置更严格的 rulesets。citeturn25view0turn18view5

### 版本与发布

这个 mock 仓库的版本策略建议分两条线。

一条是 **仓库样板本身**：按 `v0.1.0`、`v0.2.0`、`v1.0.0` 做语义化版本，配合 GitHub Release 发出 changelog。

另一条是 **技能可发布化**：若将来打算把 skill 抽出来公开安装，使用 `gh skill publish --dry-run` 做验证，再以 tag 方式发布；GitHub CLI 已提供 `gh skill publish`、`gh skill update` 等命令，并强调基于 tag / tree SHA 的可验证升级路径。citeturn34view0turn34view4turn34view2

## 备选方案比较与优先资料

### Hooks / Agent 集成方案比较

| 方案 | 实现方式 | 优点 | 缺点 | 结论 |
|---|---|---|---|---|
| 只用 `copilot-instructions.md` | 不使用自定义 agent、skill、hook | 最简单，兼容面广 | 无法做生命周期控制，也难以表达“先计划后实现” | 不足以满足幻灯片目标。 |
| custom agents + skills | `.github/agents` + `.github/skills` | 能做角色分离与步骤标准化 | 缺少运行时拦截；对高风险操作只能“提示” | 可作为最小 PoC Phase 1。 |
| custom agents + skills + hooks | 再加 `.github/hooks/*.json` | 最接近幻灯片的 Layer 1-2；可做 runtime control | 需要脚本与测试夹具 | **推荐主方案**。 |
| SDK-only host | 直接用 Copilot SDK 自建宿主 | 控制力最高 | 复杂度高，偏离“轻量起步” | 适合 Phase 2 以后。citeturn30view1turn31view0 |

### 技能目录设计比较

| 方案 | 布局 | 适用场景 | 推荐度 |
|---|---|---|---|
| 仓库原生布局 | `.github/skills/*/SKILL.md` | GitHub.com cloud agent、仓库内自用 | 最高 |
| 规范发布布局 | `skills/*/SKILL.md` | `gh skill publish` 对外发布 | 中 |
| 双布局同步 | `.github/skills` + `skills` | 既仓库内自用又对外发布 | 中高，但维护成本更高 |

### 优先资料清单

以下是我认为应当写进 `docs/sources.md` 或 README 参考段落的“优先资料次序”。前五项属于落地所必需，后五项属于增强资料。

| 优先级 | 资料 | 用途 |
|---|---|---|
| 高 | GitHub Docs: hooks configuration | hook 输入/输出格式、事件类型 |
| 高 | GitHub Docs: adding agent skills | `SKILL.md` 结构与自动触发逻辑 |
| 高 | GitHub Docs: custom agents configuration | agent profile frontmatter 设计 |
| 高 | GitHub Docs: asking Copilot to create a PR | `/task` 语法与 GitHub.com 流程 |
| 高 | GitHub Docs: review output from Copilot | PR 上 `@copilot` 迭代流程 |
| 中 | GitHub Docs: custom instructions support | 理解 Web / IDE / CLI 差异 |
| 中 | GitHub Docs: build guardrails | rulesets / CODEOWNERS / Actions 守护思路 |
| 中 | GitHub REST Docs: repositories / rules / contents | 后续自动化脚手架与配置写入 |
| 中 | GitHub CLI Manual: `gh skill` | skill 发布、安装、升级 |
| 中 | GitHub Changelog 2026 春季更新 | 最新 IDE / CLI 能力变化与预览项 | 
| 资料中的大部分差异都与“仓库原生 cloud agent”与“IDE agent mode / CLI agent”之间的能力边界相关，因此在 README 里最好把“在哪个入口演示哪项能力”写清楚。citeturn5view0turn4view0turn23view0turn20view0turn20view3turn20view6turn25view0turn26search4turn26search2turn34view2turn28view0

## 实施计划与测试清单

### 里程碑计划

| 里程碑 | 任务 | 预计工作量 |
|---|---|---|
| M1 基础骨架 | 建顶层工程、`policy/`、`README`、`package.json`、测试框架 | 低 |
| M2 Copilot 基础接入 | 写 `.github/copilot-instructions.md`、路径 instructions、两个 custom agents | 中 |
| M3 Skill 落地 | 完成 3 个 skills 与模板/清单/辅助脚本 | 中 |
| M4 Hook 落地 | 完成 `.github/hooks/policy-hooks.json` 与 5 个 hook 脚本 | 中到高 |
| M5 守护链路 | 完成 `ci.yml`、`policy-check.yml`、`CODEOWNERS`、部署 environment 文档 | 中 |
| M6 测试与示例 | 补 unit / integration、fixture、examples、usage docs | 中 |
| M7 发布整理 | 写 `DEVELOPMENT_SPEC.md`、release process、可选 `gh skill publish --dry-run` | 低到中 |

### 建议测试清单

| 检查项 | 通过标准 |
|---|---|
| Skill 自动触发 | 当 prompt 包含“基于规格实现 / 先做计划 / 输出测试点”时，Copilot 能使用 `spec-driven-implementation` |
| Planner 只做计划 | planner 不直接改 `src/**` |
| Safe-implementer 范围受限 | 改 `.github/**` 或 `policy/**` 时被 hook 拒绝或仅输出建议 |
| 危险命令拦截 | `git push --force`、`rm -rf /` 等在 `preToolUse` 被 deny |
| 受保护路径检查 | 修改 `.github/workflows/**` 时 `policy-check.yml` 失败 |
| PR 迭代格式 | `@copilot ...` 示例在文档中可直接复制 |
| `/task` 样例可用 | examples 能输出完整 GitHub.com task prompt |
| CODEOWNERS 生效 | 关键路径变更触发指定 reviewer |
| Required checks 生效 | `ci` 与 `policy-check` 未通过时不能 merge |
| Deploy reviewer 生效 | production environment 需要 reviewer 批准 |
| Secret 防护链路 | mock secret scan 命中 + 文档要求启用 GitHub push protection/secret scanning |
| KPI 对齐 | 至少能对应幻灯片中的“计划更快、危险变更被挡住、评审解释成本下降”三类指标。fileciteturn0file0 |

综合来看，这个 mock 仓库最适合作为一个 **“仓库原生、轻量起步、可逐步增强”的 Copilot PoC 基线**：Phase 1 先把 instructions + skills + 基础 CI 跑起来；Phase 2 再加 custom agents + hooks + policy-check；Phase 3 再决定是否为 MCP、SDK 宿主或 `gh skill` 发布单独扩展。这样既不背离幻灯片强调的“先轻量起步”，也真正对齐了截至 2026 年 4 月最新版 GitHub Copilot 文档里 hooks、skills、custom agents、GitHub.com `/task` 与 PR `@copilot` 的实际工作方式。fileciteturn0file0 citeturn20view0turn20view3turn4view3turn5view0turn25view0turn28view2