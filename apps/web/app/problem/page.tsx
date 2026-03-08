"use client"

import { useState } from "react"
import CodeEditor from "@/components/CodeEditor"

export default function ProblemPage() {

  const [code, setCode] = useState("")
  const [output, setOutput] = useState("")

async function runCode() {

  console.log("Run button clicked")
  console.log("Code sent:", code)

  const res = await fetch("http://localhost:3001/run", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      code: code
    })
  })

  const data = await res.json()

  console.log(data)

  setOutput(data.output || data.error)
}

  return (
    <div className="p-6">

      <h1 className="text-2xl font-bold mb-4">
        Two Sum
      </h1>

      <CodeEditor onChange={setCode} />

      <button
        onClick={runCode}
        className="mt-4 bg-blue-600 text-white px-4 py-2 rounded"
      >
        Run Code
      </button>

      <div className="mt-6 p-4 bg-black text-green-400 rounded">
        {output}
      </div>

    </div>
  )
}