# CodeForge product specification

## Product purpose

CodeForge is a focused coding workspace for learning, experimenting, and solving programming problems. Its first release is a local-development JavaScript editor; production execution must use dedicated isolated workers.

## Primary users

- Learners who need a fast browser editor and immediate feedback.
- Problem authors and mentors who need a simple execution surface before a full judge exists.

## MVP scope

### Coding workspace

- Monaco editor with JavaScript, TypeScript, Python, C++, and Java syntax modes.
- Dark and light themes, font-size control, resettable starter code, and browser-local draft persistence.
- Run button and `Cmd/Ctrl+Enter` shortcut.
- Standard-input pane, clear console action, execution status, duration, exit code, and separate stdout/stderr.
- JavaScript execution is enabled locally. Other language modes are editor-only until their isolated runners ship.

### API contract

`POST /run`

```json
{
  "language": "javascript",
  "code": "console.log('Hello')",
  "stdin": ""
}
```

Successful response:

```json
{
  "stdout": "Hello\n",
  "stderr": "",
  "exitCode": 0,
  "durationMs": 14,
  "timedOut": false
}
```

Limits for the development runner: JavaScript only, 64 KB source/input, 3 seconds wall time, and 256 KB combined output. These are resilience limits, not sandboxing.

## Non-goals for this release

- Public or multi-tenant code execution.
- Authentication, persistence beyond local drafts, scoring, hidden test cases, or leaderboards.
- Claiming that `spawn`, containers alone, or Node VM are security isolation.

## Production acceptance criteria

Before CodeForge exposes execution to untrusted users, it must run jobs through queue-backed, ephemeral, locked-down workers with no host secrets or network access, strict cgroup/process/filesystem limits, abuse controls, auditability, and integration tests against every runner image.
