# CodeForge product specification

## Product purpose

CodeForge is a focused coding workspace for learning, experimenting, and solving programming problems. Its first release is a local-development JavaScript editor; production execution must use dedicated isolated workers.

## Primary users

- Learners who need a fast browser editor and immediate feedback.
- Problem authors and mentors who need a simple execution surface before a full judge exists.

## MVP scope

### Coding workspace

- Monaco editor with JavaScript, TypeScript, Python, C++, Java, and Kotlin syntax modes.
- Dark and light themes, font-size control, resettable starter code, and browser-local draft persistence.
- Run button and `Cmd/Ctrl+Enter` shortcut.
- Standard-input pane, clear console action, execution status, duration, exit code, and separate stdout/stderr.
- JavaScript execution is enabled locally. Other language modes are editor-only until their isolated runners ship.

### API contract

`GET /languages` returns each editor language's execution capability. The UI uses this contract to avoid offering execution that is not actually provisioned.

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

All supported languages run inside the `codeforge-runner` Docker image, with network disabled and strict resource limits. JavaScript and Python have a 3-second limit; compiled languages have 8–10 seconds for compilation and execution. These are resilience limits, not a substitute for production worker orchestration.

## Non-goals for this release

- Public or multi-tenant code execution.
- Authentication, persistence beyond local drafts, scoring, hidden test cases, or leaderboards.
- Claiming that `spawn`, containers alone, or Node VM are security isolation.

## Production acceptance criteria

Before CodeForge exposes execution to untrusted users, it must run jobs through queue-backed, ephemeral, locked-down workers with no host secrets or network access, strict cgroup/process/filesystem limits, abuse controls, auditability, and integration tests against every runner image. Runners implement one contract and are registered by language, allowing the Kotlin worker to be added without changing controller or validation logic.
