import { BadRequestException, Injectable } from '@nestjs/common';
import { spawn } from 'node:child_process';

const MAX_SOURCE_BYTES = 64 * 1024;
const MAX_STDIN_BYTES = 64 * 1024;
const MAX_OUTPUT_BYTES = 256 * 1024;
const EXECUTION_TIMEOUT_MS = 3_000;

export type SupportedLanguage = 'javascript';

export interface RunCodeRequest {
  language: SupportedLanguage;
  code: string;
  stdin?: string;
}

export interface RunCodeResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  durationMs: number;
  timedOut: boolean;
}

@Injectable()
export class AppService {
  async run(body: unknown): Promise<RunCodeResult> {
    const request = this.parseRequest(body);
    return this.executeJavaScript(request);
  }

  private parseRequest(body: unknown): RunCodeRequest {
    if (typeof body !== 'object' || body === null) {
      throw new BadRequestException('Request body must be a JSON object.');
    }

    const candidate = body as Record<string, unknown>;
    const { code, language, stdin = '' } = candidate;

    if (language !== 'javascript') {
      throw new BadRequestException(
        'Only JavaScript execution is enabled in the local runner.',
      );
    }

    if (typeof code !== 'string' || code.trim().length === 0) {
      throw new BadRequestException('Code must be a non-empty string.');
    }

    if (typeof stdin !== 'string') {
      throw new BadRequestException('stdin must be a string.');
    }

    if (Buffer.byteLength(code) > MAX_SOURCE_BYTES) {
      throw new BadRequestException('Code exceeds the 64 KB limit.');
    }

    if (Buffer.byteLength(stdin) > MAX_STDIN_BYTES) {
      throw new BadRequestException('stdin exceeds the 64 KB limit.');
    }

    if (code.includes('\0') || stdin.includes('\0')) {
      throw new BadRequestException('Null bytes are not allowed.');
    }

    return { language, code, stdin };
  }

  private executeJavaScript(request: RunCodeRequest): Promise<RunCodeResult> {
    return new Promise((resolve, reject) => {
      const startedAt = performance.now();
      const child = spawn(process.execPath, ['--eval', request.code], {
        shell: false,
        stdio: ['pipe', 'pipe', 'pipe'],
        windowsHide: true,
      });

      let stdout = '';
      let stderr = '';
      let outputBytes = 0;
      let timedOut = false;
      let outputLimitReached = false;
      let settled = false;

      const finish = (exitCode: number | null) => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);

        if (outputLimitReached) {
          stderr += '\nOutput limit exceeded (256 KB).';
        }

        resolve({
          stdout,
          stderr,
          exitCode,
          durationMs: Math.round(performance.now() - startedAt),
          timedOut,
        });
      };

      const stop = () => {
        if (!child.killed) child.kill('SIGKILL');
      };

      const appendOutput = (chunk: Buffer, stream: 'stdout' | 'stderr') => {
        const remaining = MAX_OUTPUT_BYTES - outputBytes;
        if (remaining <= 0) {
          outputLimitReached = true;
          stop();
          return;
        }

        const limitedChunk = chunk.subarray(0, remaining);
        outputBytes += limitedChunk.length;
        const text = limitedChunk.toString('utf8');
        if (stream === 'stdout') stdout += text;
        else stderr += text;

        if (
          limitedChunk.length < chunk.length ||
          outputBytes >= MAX_OUTPUT_BYTES
        ) {
          outputLimitReached = true;
          stop();
        }
      };

      const timeout = setTimeout(() => {
        timedOut = true;
        stop();
      }, EXECUTION_TIMEOUT_MS);

      child.stdout.on('data', (chunk: Buffer) => appendOutput(chunk, 'stdout'));
      child.stderr.on('data', (chunk: Buffer) => appendOutput(chunk, 'stderr'));
      child.on('error', (error: Error) => {
        clearTimeout(timeout);
        if (!settled) reject(error);
      });
      child.on('close', finish);
      child.stdin.end(request.stdin);
    });
  }
}
