import { Injectable } from '@nestjs/common';
import { LanguageCapability, RunCodeResult } from './execution/execution.types';
import { RunnerRegistry } from './execution/runner.registry';
import { RunRequestValidator } from './execution/run-request.validator';

@Injectable()
export class AppService {
  constructor(
    private readonly requestValidator: RunRequestValidator,
    private readonly runnerRegistry: RunnerRegistry,
  ) {}

  async run(body: unknown): Promise<RunCodeResult> {
    const request = this.requestValidator.validate(body);
    return this.runnerRegistry.execute(request);
  }

  languageCapabilities(): LanguageCapability[] {
    return this.runnerRegistry.capabilities();
  }
}
