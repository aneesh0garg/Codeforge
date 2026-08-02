import { Injectable } from '@nestjs/common';
import { CodeRunner } from './code-runner.interface';
import { DockerRunnerFactory } from './docker.runner';
import {
  Language,
  LanguageCapability,
  RunCodeRequest,
  RunCodeResult,
} from './execution.types';

@Injectable()
export class RunnerRegistry {
  private readonly runners: ReadonlyMap<Language, CodeRunner>;

  constructor(factory: DockerRunnerFactory) {
    this.runners = new Map<Language, CodeRunner>([
      [
        'javascript',
        factory.create({
          language: 'javascript',
          extension: 'js',
          command: 'node /submission/Main.js < /submission/input.txt',
          timeoutMs: 3_000,
        }),
      ],
      [
        'typescript',
        factory.create({
          language: 'typescript',
          extension: 'ts',
          command:
            'tsc /submission/Main.ts --outDir /workspace && node /workspace/Main.js < /submission/input.txt',
          timeoutMs: 20_000,
        }),
      ],
      [
        'python',
        factory.create({
          language: 'python',
          extension: 'py',
          command: 'python3 /submission/Main.py < /submission/input.txt',
          timeoutMs: 3_000,
        }),
      ],
      [
        'cpp',
        factory.create({
          language: 'cpp',
          extension: 'cpp',
          command:
            'g++ -O2 -std=c++20 /submission/Main.cpp -o /workspace/main && /workspace/main < /submission/input.txt',
          timeoutMs: 20_000,
        }),
      ],
      [
        'java',
        factory.create({
          language: 'java',
          extension: 'java',
          command:
            'javac -d /workspace /submission/Main.java && java -cp /workspace Main < /submission/input.txt',
          timeoutMs: 20_000,
        }),
      ],
      [
        'kotlin',
        factory.create({
          language: 'kotlin',
          extension: 'kt',
          command:
            'kotlinc -J-Djansi.tmpdir=/workspace /submission/Main.kt -include-runtime -d /workspace/main.jar && java -jar /workspace/main.jar < /submission/input.txt',
          timeoutMs: 60_000,
        }),
      ],
    ]);
  }

  capabilities(): LanguageCapability[] {
    return [...this.runners.values()].map((runner) => runner.capability);
  }
  execute(request: RunCodeRequest): Promise<RunCodeResult> {
    return this.getRunner(request.language).execute(request);
  }

  private getRunner(language: Language): CodeRunner {
    const runner = this.runners.get(language);
    if (!runner) throw new Error(`No runner registered for ${language}.`);
    return runner;
  }
}
