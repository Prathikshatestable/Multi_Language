# Merge report — `CSharp_TS_JS` PSC fixtures

## Branch

- **Target:** `CSharp_TS_JS`
- **Repository:** `Prathikshatestable/Multi_Language`

## Integration assessment

The branch combines three upstream corpora under `apps/csharp`, `apps/javascript`, and `apps/typescript`. Unlike `PY_C_CPP`, there is no single runtime bridge; integration is documented via a shared JSON Schema (`integration/contracts/order-handoff-v1.schema.json`) and orchestrated by root CI.

## PSC delivery (pull requests)

| PR | Scope |
|----|--------|
| Performance fixtures (C#, JavaScript, TypeScript) | `/perf/` trees + partial tests + churn commits |
| Security fixtures | `security-fixtures/`, `.secrets.baseline`, IaC, history secret |
| Compliance fixtures | per-app `compliance-fixtures/` |
| Root integration + dataset appendix | CI workflow, `integration/`, root `dataset.json` append |

| #15 | Performance fixtures (C#, JS, TS) |
| #16 | Security fixtures, IaC, baseline, history secret |
| #17 | Compliance fixtures (C#, JS, TS) |
| #18 | Root CI, integration contract, dataset appendix |