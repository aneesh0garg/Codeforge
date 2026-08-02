import { BadRequestException } from '@nestjs/common';
import { AppService } from './app.service';

describe('AppService', () => {
  const service = new AppService();

  it('runs JavaScript without shell interpolation', async () => {
    await expect(
      service.run({
        language: 'javascript',
        code: 'console.log(`hello ${2 + 3}`)',
      }),
    ).resolves.toMatchObject({
      stdout: 'hello 5\n',
      stderr: '',
      exitCode: 0,
      timedOut: false,
    });
  });

  it('rejects unsupported languages before execution', async () => {
    await expect(
      service.run({ language: 'python', code: "print('hello')" }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
