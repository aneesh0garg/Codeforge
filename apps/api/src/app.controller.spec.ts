import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;
  const appService = { run: jest.fn() };

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [{ provide: AppService, useValue: appService }],
    }).compile();

    appController = app.get<AppController>(AppController);
    appService.run.mockReset();
  });

  it('returns the runner health contract', () => {
    expect(appController.health()).toEqual({
      status: 'ok',
      service: 'codeforge-api',
      runner: 'local-development-only',
    });
  });

  it('delegates execution to the service', async () => {
    const request = { language: 'javascript', code: 'console.log(1)' };
    const result = {
      stdout: '1\n',
      stderr: '',
      exitCode: 0,
      durationMs: 1,
      timedOut: false,
    };
    appService.run.mockResolvedValue(result);

    await expect(appController.run(request)).resolves.toEqual(result);
    expect(appService.run).toHaveBeenCalledWith(request);
  });
});
