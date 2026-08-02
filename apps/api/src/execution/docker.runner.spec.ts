import { spawnSync } from 'node:child_process';
import { AppService } from '../app.service';
import { LocalProcessExecutor } from './local-process.executor';
import { DockerRunnerFactory } from './docker.runner';
import { RunnerRegistry } from './runner.registry';
import { RunRequestValidator } from './run-request.validator';

const runnerImageAvailable =
  spawnSync('docker', ['image', 'inspect', 'codeforge-runner:latest'], {
    stdio: 'ignore',
  }).status === 0;
const describeRunner = runnerImageAvailable ? describe : describe.skip;

describeRunner('Docker language runners', () => {
  jest.setTimeout(90_000);

  const service = new AppService(
    new RunRequestValidator(),
    new RunnerRegistry(new DockerRunnerFactory(new LocalProcessExecutor())),
  );

  it.each([
    ['javascript', 'console.log(42)', '42\n'],
    ['typescript', 'const answer: number = 42; console.log(answer);', '42\n'],
    ['python', 'print(42)', '42\n'],
    [
      'cpp',
      '#include <iostream>\nint main() { std::cout << 42 << "\\n"; }',
      '42\n',
    ],
    [
      'java',
      'class Main { public static void main(String[] args) { System.out.println(42); } }',
      '42\n',
    ],
    ['kotlin', 'fun main() { println(42) }', '42\n'],
  ] as const)(
    'executes %s in its isolated runner',
    async (language, code, stdout) => {
      await expect(service.run({ language, code })).resolves.toMatchObject({
        stdout,
        stderr: '',
        exitCode: 0,
        timedOut: false,
      });
    },
  );
});
