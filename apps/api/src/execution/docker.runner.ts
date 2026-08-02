import { execFile } from 'node:child_process';
import { Injectable } from '@nestjs/common';
import { chmod, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { promisify } from 'node:util';
import { CodeRunner } from './code-runner.interface';
import {
  Language,
  LanguageCapability,
  RunCodeRequest,
  RunCodeResult,
} from './execution.types';
import { LocalProcessExecutor } from './local-process.executor';

type Config = {
  language: Language;
  extension: string;
  command: string;
  timeoutMs: number;
};

const execFileAsync = promisify(execFile);

@Injectable()
export class DockerRunnerFactory {
  constructor(private readonly executor: LocalProcessExecutor) {}

  create(config: Config): CodeRunner {
    return new DockerRunner(this.executor, config);
  }
}

class DockerRunner implements CodeRunner {
  readonly language: Language;
  readonly capability: LanguageCapability;

  constructor(
    private readonly executor: LocalProcessExecutor,
    private readonly config: Config,
  ) {
    this.language = config.language;
    this.capability = {
      id: config.language,
      available: true,
      runner: 'isolated-worker',
      message: 'Available through the isolated Docker runner.',
    };
  }

  async execute(request: RunCodeRequest): Promise<RunCodeResult> {
    const directory = await mkdtemp(join(tmpdir(), 'codeforge-'));
    const source = join(directory, `Main.${this.config.extension}`);
    const containerName = `codeforge-${randomUUID()}`;
    try {
      await writeFile(source, request.code);
      await writeFile(join(directory, 'input.txt'), request.stdin);
      await chmod(directory, 0o755);
      await chmod(source, 0o644);
      await chmod(join(directory, 'input.txt'), 0o644);
      return await this.executor.execute(
        'docker',
        [
          'run',
          '--rm',
          '--name',
          containerName,
          '--network',
          'none',
          '--read-only',
          '--cap-drop',
          'ALL',
          '--security-opt',
          'no-new-privileges',
          '--pids-limit',
          '64',
          '--memory',
          '512m',
          '--cpus',
          '1',
          '--tmpfs',
          '/tmp:rw,exec,nosuid,size=32m,mode=1777',
          '--tmpfs',
          '/workspace:rw,exec,nosuid,size=64m,mode=1777',
          '--mount',
          `type=bind,src=${directory},dst=/submission,readonly`,
          '--workdir',
          '/workspace',
          'codeforge-runner:latest',
          'sh',
          '-lc',
          this.config.command,
        ],
        '',
        this.config.timeoutMs,
      );
    } finally {
      await rm(directory, { recursive: true, force: true });
      await execFileAsync('docker', ['rm', '--force', containerName]).catch(
        () => undefined,
      );
    }
  }
}
