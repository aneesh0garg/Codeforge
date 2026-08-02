'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import CodeEditor from '@/components/CodeEditor';

type Language = 'javascript' | 'typescript' | 'python' | 'cpp' | 'java' | 'kotlin';
type Theme = 'vs-dark' | 'light';
type LanguageCapability = {
  id: Language;
  available: boolean;
  runner: 'local-development' | 'isolated-worker';
  message: string;
};
type RunResult = {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  durationMs: number;
  timedOut: boolean;
};

const DRAFT_KEY = 'codeforge.workspace.v1';
const starterCode: Record<Language, string> = {
  javascript: `// Run this file with Cmd/Ctrl + Enter\n\nconst values = [2, 7, 11, 15];\nconst target = 9;\n\nfunction twoSum(numbers, goal) {\n  const seen = new Map();\n\n  for (let index = 0; index < numbers.length; index += 1) {\n    const complement = goal - numbers[index];\n    if (seen.has(complement)) return [seen.get(complement), index];\n    seen.set(numbers[index], index);\n  }\n\n  return [];\n}\n\nconsole.log(twoSum(values, target));`,
  typescript: `function greet(name: string): string {\n  return \`Hello, \${name}!\`;\n}\n\nconsole.log(greet('CodeForge'));`,
  python: `def two_sum(values, target):\n    seen = {}\n    for index, value in enumerate(values):\n        complement = target - value\n        if complement in seen:\n            return [seen[complement], index]\n        seen[value] = index\n    return []\n\nprint(two_sum([2, 7, 11, 15], 9))`,
  cpp: `#include <iostream>\n\nint main() {\n  std::cout << "Hello, CodeForge!" << std::endl;\n  return 0;\n}`,
  java: `class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello, CodeForge!");\n  }\n}`,
  kotlin: `fun main() {\n  val values = listOf(2, 7, 11, 15)\n  println(values)\n}`,
};

const languageLabels: Record<Language, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  python: 'Python',
  cpp: 'C++',
  java: 'Java',
  kotlin: 'Kotlin',
};

const fallbackCapabilities: LanguageCapability[] = [
  {
    id: 'javascript',
    available: true,
    runner: 'local-development',
    message: 'Available through the trusted local-development runner.',
  },
  ...(['typescript', 'python', 'cpp', 'java', 'kotlin'] as const).map((id) => ({
    id,
    available: true,
    runner: 'isolated-worker' as const,
    message: `${languageLabels[id]} runs in the isolated Docker runner.`,
  })),
];

export default function ProblemPage() {
  const [language, setLanguage] = useState<Language>('javascript');
  const [code, setCode] = useState(starterCode.javascript);
  const [stdin, setStdin] = useState('');
  const [theme, setTheme] = useState<Theme>('vs-dark');
  const [fontSize, setFontSize] = useState(14);
  const [result, setResult] = useState<RunResult | null>(null);
  const [message, setMessage] = useState('Ready to run JavaScript locally.');
  const [isRunning, setIsRunning] = useState(false);
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [capabilities, setCapabilities] = useState(fallbackCapabilities);

  useEffect(() => {
    const savedDraft = window.localStorage.getItem(DRAFT_KEY);
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft) as Partial<{
          language: Language;
          code: string;
          stdin: string;
          theme: Theme;
          fontSize: number;
        }>;
        if (draft.language && draft.language in starterCode) setLanguage(draft.language);
        if (typeof draft.code === 'string') setCode(draft.code);
        if (typeof draft.stdin === 'string') setStdin(draft.stdin);
        if (draft.theme === 'vs-dark' || draft.theme === 'light') setTheme(draft.theme);
        if (typeof draft.fontSize === 'number') setFontSize(draft.fontSize);
      } catch {
        window.localStorage.removeItem(DRAFT_KEY);
      }
    }
    setDraftLoaded(true);
  }, []);

  useEffect(() => {
    let active = true;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

    fetch(`${apiUrl}/languages`)
      .then(async (response) => {
        if (!response.ok) throw new Error('Unable to load language capabilities.');
        return (await response.json()) as LanguageCapability[];
      })
      .then((payload) => {
        if (active) setCapabilities(payload);
      })
      .catch(() => {
        // The local fallback makes the workspace usable while the API starts.
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!draftLoaded) return;
    window.localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({ language, code, stdin, theme, fontSize }),
    );
  }, [code, draftLoaded, fontSize, language, stdin, theme]);

  const output = useMemo(() => {
    if (!result) return '';
    return [result.stdout, result.stderr].filter(Boolean).join('\n');
  }, [result]);

  const activeCapability = useMemo(
    () => capabilities.find((capability) => capability.id === language),
    [capabilities, language],
  );

  const runCode = useCallback(async () => {
    if (!activeCapability?.available) {
      setResult(null);
      setMessage(activeCapability?.message ?? 'This language runner is not available.');
      return;
    }

    setIsRunning(true);
    setMessage('Running locally…');
    setResult(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
      const response = await fetch(`${apiUrl}/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, code, stdin }),
      });
      const payload = (await response.json()) as RunResult | { message?: string };

      if (!response.ok) {
        throw new Error('message' in payload ? payload.message : 'Execution failed.');
      }

      const execution = payload as RunResult;
      setResult(execution);
      setMessage(execution.timedOut ? 'Execution timed out after 3 seconds.' : 'Execution finished.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to reach the execution API.');
    } finally {
      setIsRunning(false);
    }
  }, [activeCapability, code, language, stdin]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault();
        void runCode();
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [runCode]);

  const selectLanguage = (nextLanguage: Language) => {
    setLanguage(nextLanguage);
    setCode(starterCode[nextLanguage]);
    setResult(null);
    setMessage(`${languageLabels[nextLanguage]} starter loaded.`);
  };

  return (
    <main className="workspace-shell">
      <header className="workspace-header">
        <Link className="brand" href="/">CodeForge</Link>
        <div className="workspace-title">
          <span className="status-dot" />
          <span>Scratchpad</span>
          <span className="muted">• local draft</span>
        </div>
        <div className="header-actions">
          <button className="icon-button" onClick={() => setTheme(theme === 'vs-dark' ? 'light' : 'vs-dark')} type="button">
            {theme === 'vs-dark' ? 'Light' : 'Dark'}
          </button>
          <button className="run-button" disabled={isRunning || !activeCapability?.available} onClick={() => void runCode()} type="button">
            <span>{isRunning ? 'Running…' : activeCapability?.available ? 'Run' : 'Runner unavailable'}</span>
            <kbd>⌘↵</kbd>
          </button>
        </div>
      </header>

      <section className="workspace-grid">
        <aside className="problem-panel">
          <p className="eyebrow">Workspace guide</p>
          <h1>Explore with intent.</h1>
          <p>
            This is your local coding scratchpad. Drafts persist in this browser;
            Available runners execute through the local development API; other language modes stay safely editor-only until their isolated workers are ready.
          </p>
          <div className="guide-card">
            <h2>How to use it</h2>
            <ol>
              <li>Choose a language mode.</li>
              <li>Write code and optional standard input.</li>
              <li>Run with the button or ⌘ / Ctrl + Enter.</li>
            </ol>
          </div>
          <div className="security-note">
            <strong>Local only.</strong> The included JavaScript runner is not a production sandbox.
          </div>
        </aside>

        <section className="editor-column" aria-label="Code editor">
          <div className="editor-toolbar">
            <select aria-label="Programming language" onChange={(event) => selectLanguage(event.target.value as Language)} value={language}>
              {Object.entries(languageLabels).map(([key, label]) => {
                const capability = capabilities.find((item) => item.id === key);
                return <option key={key} value={key}>{label}{capability?.available ? '' : ' — editor only'}</option>;
              })}
            </select>
            <div className="toolbar-spacer" />
            <button aria-label="Decrease editor font size" className="toolbar-button" onClick={() => setFontSize((size) => Math.max(12, size - 1))} type="button">A−</button>
            <span className="font-readout">{fontSize}px</span>
            <button aria-label="Increase editor font size" className="toolbar-button" onClick={() => setFontSize((size) => Math.min(22, size + 1))} type="button">A+</button>
            <button className="toolbar-button" onClick={() => { setCode(starterCode[language]); setMessage('Starter code restored.'); }} type="button">Reset</button>
          </div>
          <div className="editor-frame">
            <CodeEditor fontSize={fontSize} language={language} onChange={setCode} theme={theme} value={code} />
          </div>
        </section>

        <section className="console-column" aria-label="Execution console">
          <div className="panel-heading">
            <div><span className="panel-label">Standard input</span><span className="muted">Optional</span></div>
          </div>
          <textarea className="stdin-box" onChange={(event) => setStdin(event.target.value)} placeholder="Input passed to process.stdin" value={stdin} />
          <div className="panel-heading console-heading">
            <div><span className="panel-label">Console</span><span className="muted">{message}</span></div>
            <button className="clear-button" onClick={() => { setResult(null); setMessage('Console cleared.'); }} type="button">Clear</button>
          </div>
          <div aria-live="polite" className={`console-output ${result?.stderr ? 'has-error' : ''}`}>
            {isRunning ? <span className="console-pulse">Executing…</span> : output || <span className="console-placeholder">Output will appear here.</span>}
          </div>
          {result && (
            <div className="run-meta">
              <span>{result.timedOut ? 'Timed out' : 'Complete'}</span>
              <span>{result.durationMs} ms</span>
              <span>Exit {result.exitCode ?? '—'}</span>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
