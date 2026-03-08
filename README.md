# CodeForge – Online Code Runner (Prototype)

## Overview

**CodeForge** is a prototype web application that allows users to write and execute code from a browser.
The system consists of a **frontend editor** and a **backend execution API** that runs the submitted code and returns the output.

The goal of this project is to gradually evolve into a **multi-language online coding platform** similar to coding playgrounds or competitive programming environments.

---

# Architecture

The current system has two main components.

```
Frontend (Next.js)
      │
      │  POST /run
      ▼
Backend API (NestJS)
      │
      │  node -e "user code"
      ▼
Node.js Runtime
      │
      ▼
stdout / stderr
      │
      ▼
Frontend Console Output
```

### Components

**Frontend**

* Built with **Next.js**
* Contains a code editor UI
* Sends code to backend
* Displays execution results

**Backend**

* Built with **NestJS**
* Provides API endpoints
* Executes user code using Node.js
* Returns output or errors

---

# Current Features

* Browser-based code editor
* Run JavaScript code from UI
* Backend execution via Node.js
* Console output returned to UI
* Error output returned to UI
* Health check endpoint

Example:

Input:

```
console.log(2 + 3)
```

Output:

```
5
```

---

# API Endpoints

## Health Check

```
GET /health
```

Response:

```json
{
  "status": "ok",
  "service": "codeforge-api"
}
```

---

## Run Code

```
POST /run
```

Request:

```json
{
  "code": "console.log(2+3)"
}
```

Response:

```json
{
  "output": "5\n"
}
```

If execution fails:

```json
{
  "error": "ReferenceError: x is not defined"
}
```

---

# How Code Execution Works

1. User writes code in the editor.
2. Clicking **Run** triggers a frontend function.
3. The frontend sends the code to the backend `/run` API.
4. The backend executes the code using Node.js:

```
node -e "<code>"
```

5. The backend captures:

* `stdout`
* `stderr`

6. Output is returned to the frontend and displayed in the console panel.

---

# Project Structure (Simplified)

```
codeforge/
│
├── frontend/
│   ├── app/
│   │   └── page.tsx
│   └── components/
│
├── backend/
│   ├── src/
│   │   └── app_controller.ts
│   └── main.ts
│
└── README.md
```

---

# How to Run the Project

## 1. Clone the Repository

```
git clone <repo-url>
cd codeforge
```

---

# Run Backend (NestJS)

Navigate to backend:

```
cd backend
```

Install dependencies:

```
npm install
```

Start server:

```
npm run start:dev
```

Server runs on:

```
http://localhost:3000
```

Test health endpoint:

```
http://localhost:3000/health
```

Expected response:

```
{"status":"ok","service":"codeforge-api"}
```

---

# Run Frontend (Next.js)

Open a new terminal.

Navigate to frontend:

```
cd frontend
```

Install dependencies:

```
npm install
```

Run development server:

```
npm run dev
```

Open browser:

```
http://localhost:3001
```

---

# Example Workflow

1. Open the web app
2. Write code in the editor

Example:

```
console.log("Hello CodeForge")
```

3. Click **Run**

Expected output:

```
Hello CodeForge
```

---

# Known Limitations (Current Prototype)

This version is intended for development/testing and **not production ready**.

### 1. Command Injection Risk

User code is executed directly in the system environment.

Example:

```
require('child_process').exec('rm -rf /')
```

Proper sandboxing is required.

---

### 2. Infinite Loops

Code like:

```
while(true){}
```

can block the Node process.

Timeout mechanisms are required.

---

### 3. Raw Error Output

Currently returns full Node stack traces.

Example:

```
ReferenceError: x is not defined
    at node:internal/vm
```

These should be cleaned before sending to UI.

---

### 4. Single Language Support

Currently only supports:

```
JavaScript (Node.js)
```

---

### 5. No Execution Isolation

Code runs in the same environment as the backend.

Future versions should run inside:

* containers
* sandboxes
* isolated runtimes

---

# Roadmap / Next Steps

## 1. Safer Execution Engine

Replace:

```
exec()
```

with:

```
spawn()
```

Benefits:

* safer argument handling
* avoids shell parsing issues
* better control over execution

---

## 2. Execution Timeouts

Add execution limits (e.g. 3 seconds).

Example:

```
while(true){}
```

should return:

```
Execution timed out
```

---

## 3. Clean Error Formatting

Instead of returning full stack traces:

```
ReferenceError: x is not defined
at node:internal/vm
```

Return:

```
ReferenceError: x is not defined
```

---

## 4. Improve Frontend Console

Add a structured console view:

```
--------------------
Output
--------------------
Hello
5

--------------------
Errors
--------------------
ReferenceError: x is not defined
```

---

# Multi-Language Support Plan

Future versions will support multiple programming languages.

### Supported Languages (planned)

```
JavaScript
Python
C++
Java
Go
```

---

## Proposed API Design

Separate endpoints per language.

Example:

```
POST /run/javascript
POST /run/python
POST /run/cpp
POST /run/java
```

Request:

```json
{
  "code": "print('Hello')"
}
```

---

## Language Runners

### JavaScript

```
node -e "<code>"
```

### Python

```
python3 -c "<code>"
```

### C++

```
g++ program.cpp
./a.out
```

### Java

```
javac Main.java
java Main
```

---

## Future Execution Architecture

To safely support multiple languages, execution should happen inside **containers**.

Example architecture:

```
Frontend
    │
    ▼
Execution API
    │
    ▼
Docker Runner
    │
    ├── Node Container
    ├── Python Container
    ├── C++ Container
    └── Java Container
```

Benefits:

* secure sandbox
* isolated environments
* scalable execution

---

# Long-Term Vision

CodeForge can evolve into a platform with:

* coding playground
* multi-language execution
* coding challenge system
* automated test cases
* competitive programming judge

---

# License

Internal prototype – educational / experimental use.
