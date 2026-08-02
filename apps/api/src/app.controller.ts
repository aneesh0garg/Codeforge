import { Body, Controller, Get, Post } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('/health')
  health() {
    return {
      status: 'ok',
      service: 'codeforge-api',
      runner: 'local-development-only',
    };
  }

  @Post('/run')
  run(@Body() body: unknown) {
    return this.appService.run(body);
  }
}
