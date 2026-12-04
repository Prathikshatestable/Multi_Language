# Multi-language handoff contract (synthetic)

`CSharp_TS_JS` keeps each app buildable in its own `apps/<language>/` tree. This folder documents the **shared contract** all three stacks align to without changing production application code.

- **Schema:** `contracts/order-handoff-v1.schema.json`
- **C# reference:** `apps/csharp/src/OrderKit.Contracts/Platform/Integrations.cs` (existing planted integration surface)
- **TypeScript reference:** `apps/typescript/packages/domain/src/platform/integrations.ts`
- **JavaScript reference:** `apps/javascript/Tool Triggering (Synthetic Data)/tool_integration.js`

Root CI (`.github/workflows/ci.yml`) runs each app's native test entrypoint so the branch behaves as one PSC test monorepo.