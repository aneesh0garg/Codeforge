'use client';

import Editor from '@monaco-editor/react';

type CodeEditorProps = {
  language: string;
  value: string;
  theme: 'vs-dark' | 'light';
  fontSize: number;
  onChange: (value: string) => void;
};

export default function CodeEditor({
  language,
  value,
  theme,
  fontSize,
  onChange,
}: CodeEditorProps) {
  return (
    <Editor
      height="100%"
      language={language}
      value={value}
      theme={theme}
      onChange={(nextValue) => onChange(nextValue ?? '')}
      options={{
        automaticLayout: true,
        fontSize,
        fontFamily: 'var(--font-mono)',
        minimap: { enabled: false },
        padding: { top: 18, bottom: 18 },
        scrollBeyondLastLine: false,
        smoothScrolling: true,
        tabSize: 2,
        wordWrap: 'on',
      }}
    />
  );
}
