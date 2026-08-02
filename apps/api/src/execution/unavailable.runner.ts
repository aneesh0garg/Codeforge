import { NotImplementedException } from '@nestjs/common';
import { CodeRunner } from './code-runner.interface';
import { Language, LanguageCapability, RunCodeResult } from './execution.types';

export class UnavailableRunner implements CodeRunner {
  readonly capability: LanguageCapability;

  constructor(readonly language: Language) {
    this.capability = {
      id: language,
      available: false,
      runner: 'isolated-worker',
      message: `${language} requires its isolated worker image before execution can be enabled.`,
    };
  }

  execute(): Promise<RunCodeResult> {
    throw new NotImplementedException(this.capability.message);
  }
}
