"use client"

import Editor from "@monaco-editor/react"
import { useState, useEffect } from "react"

export default function CodeEditor({ onChange }) {

  const initialCode = `console.log(2 + 3)`

  const [code, setCode] = useState(initialCode)

  // Send initial code to parent
  useEffect(() => {
    onChange(initialCode)
  }, [])

  function handleChange(value) {
    setCode(value)
    onChange(value)
  }

  return (
    <div style={{ height: "500px" }}>
      <Editor
        height="100%"
        defaultLanguage="javascript"
        value={code}
        onChange={(value) => handleChange(value)}
        theme="vs-dark"
      />
    </div>
  )
}