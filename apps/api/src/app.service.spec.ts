import { BadRequestException } from '@nestjs/common';
import { AppService } from './app.service';
import { DockerRunnerFactory } from './execution/docker.runner';
import { LocalProcessExecutor } from './execution/local-process.executor';
import { RunnerRegistry } from './execution/runner.registry';
import { RunRequestValidator } from './execution/run-request.validator';

describe('AppService', () => {
  const service = new AppService(
    new RunRequestValidator(),
    new RunnerRegistry(new DockerRunnerFactory(new LocalProcessExecutor())),
  );

  it('rejects invalid language identifiers before execution', async () => {
    await expect(
      service.run({ language: 'ruby', code: "puts 'hello'" }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('advertises Kotlin as an isolated runner', () => {
    expect(service.languageCapabilities()).toContainEqual(
      expect.objectContaining({
        id: 'kotlin',
        available: true,
        runner: 'isolated-worker',
      }),
    );
  });
});
