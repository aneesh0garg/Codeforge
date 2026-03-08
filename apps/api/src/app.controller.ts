import { Controller, Post, Get, Body } from '@nestjs/common';
import { exec } from 'child_process';

@Controller()
export class AppController {

  @Get('/health')
  health() {
    return {
      status: 'ok',
      service: 'codeforge-api'
    };
  }

  @Post('/run')
  run(@Body() body) {

    const code = body.code.replace(/"/g, '\\"');

    console.log("Code received:", code);

    return new Promise((resolve) => {

      exec(`node -e "${code}"`, (err, stdout, stderr) => {

        console.log("stdout:", stdout);
        console.log("stderr:", stderr);

        if (err) {
          resolve({ error: stderr });
        } else {
          resolve({ output: stdout });
        }

      });

    });

  }

}