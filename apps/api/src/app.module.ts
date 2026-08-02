import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DockerRunnerFactory } from './execution/docker.runner';
import { LocalProcessExecutor } from './execution/local-process.executor';
import { RunnerRegistry } from './execution/runner.registry';
import { RunRequestValidator } from './execution/run-request.validator';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [
    AppService,
    RunRequestValidator,
    RunnerRegistry,
    DockerRunnerFactory,
    LocalProcessExecutor,
  ],
})
export class AppModule {}
