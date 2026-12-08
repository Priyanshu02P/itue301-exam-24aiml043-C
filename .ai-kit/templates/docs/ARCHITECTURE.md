# Architecture · Last verified: YYYY-MM-DD
```mermaid
flowchart LR
  UI[React SPA] -->|REST /api/v1| API[routes→services→repos] --> DB[(MongoDB)]
  API --> JOB[in-process cron] --> DB
```
| Module | Responsibility | Depends on |
|---|---|---|
Conventions: error `{error:{code,message,details}}` · auth <JWT+roles> · pagination `?page&limit` · config via env (.env.example)
Jobs: | name | schedule | does |
