import { Injectable } from '@nestjs/common';
import { spawn } from 'node:child_process';
import { RunCodeResult } from './execution.types';

const MAX_OUTPUT_BYTES = 256 * 1024;
const DEFAULT_EXECUTION_TIMEOUT_MS = 3_000;

@Injectable()
export class LocalProcessExecutor {
  execute(
    command: string,
    args: string[],
    stdin: string,
    timeoutMs = DEFAULT_EXECUTION_TIMEOUT_MS,
  ): Promise<RunCodeResult> {
    return new Promise((resolve, reject) => {
      const startedAt = performance.now();
      const child = spawn(command, args, {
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
        if (outputLimitReached) stderr += '\nOutput limit exceeded (256 KB).';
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
        if (stream === 'stdout') stdout += limitedChunk.toString('utf8');
        else stderr += limitedChunk.toString('utf8');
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
      }, timeoutMs);

      child.stdout.on('data', (chunk: Buffer) => appendOutput(chunk, 'stdout'));
      child.stderr.on('data', (chunk: Buffer) => appendOutput(chunk, 'stderr'));
      child.on('error', (error: Error) => {
        clearTimeout(timeout);
        if (!settled) reject(error);
      });
      child.on('close', finish);
      child.stdin.end(stdin);
    });
  }
}
