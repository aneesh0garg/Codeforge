export const LANGUAGES = [
  'javascript',
  'typescript',
  'python',
  'cpp',
  'java',
  'kotlin',
] as const;

export type Language = (typeof LANGUAGES)[number];

export interface RunCodeRequest {
  language: Language;
  code: string;
  stdin: string;
}

export interface RunCodeResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  durationMs: number;
  timedOut: boolean;
}

export interface LanguageCapability {
  id: Language;
  available: boolean;
  runner: 'local-development' | 'isolated-worker';
  message: string;
}
