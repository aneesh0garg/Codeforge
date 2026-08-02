import { Injectable } from '@nestjs/common';
import { CodeRunner } from './code-runner.interface';
import {
  LanguageCapability,
  RunCodeRequest,
  RunCodeResult,
} from './execution.types';
import { LocalProcessExecutor } from './local-process.executor';

@Injectable()
export class JavaScriptRunner implements CodeRunner {
  readonly language = 'javascript' as const;
  readonly capability: LanguageCapability = {
    id: this.language,
    available: true,
    runner: 'local-development',
    message: 'Available through the trusted local-development runner.',
  };

  constructor(private readonly processExecutor: LocalProcessExecutor) {}

  execute(request: RunCodeRequest): Promise<RunCodeResult> {
    return this.processExecutor.execute(
      process.execPath,
      ['--eval', request.code],
      request.stdin,
    );
  }
}
