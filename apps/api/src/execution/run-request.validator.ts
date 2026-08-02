import { BadRequestException, Injectable } from '@nestjs/common';
import { LANGUAGES, RunCodeRequest } from './execution.types';

const MAX_SOURCE_BYTES = 64 * 1024;
const MAX_STDIN_BYTES = 64 * 1024;

@Injectable()
export class RunRequestValidator {
  validate(body: unknown): RunCodeRequest {
    if (typeof body !== 'object' || body === null) {
      throw new BadRequestException('Request body must be a JSON object.');
    }

    const candidate = body as Record<string, unknown>;
    const { code, language, stdin = '' } = candidate;

    if (
      typeof language !== 'string' ||
      !LANGUAGES.includes(language as never)
    ) {
      throw new BadRequestException('Select a supported editor language.');
    }

    if (typeof code !== 'string' || code.trim().length === 0) {
      throw new BadRequestException('Code must be a non-empty string.');
    }

    if (typeof stdin !== 'string') {
      throw new BadRequestException('stdin must be a string.');
    }

    if (Buffer.byteLength(code) > MAX_SOURCE_BYTES) {
      throw new BadRequestException('Code exceeds the 64 KB limit.');
    }

    if (Buffer.byteLength(stdin) > MAX_STDIN_BYTES) {
      throw new BadRequestException('stdin exceeds the 64 KB limit.');
    }

    if (code.includes('\0') || stdin.includes('\0')) {
      throw new BadRequestException('Null bytes are not allowed.');
    }

    return { language: language as RunCodeRequest['language'], code, stdin };
  }
}
