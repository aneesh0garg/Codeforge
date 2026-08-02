import {
  Language,
  LanguageCapability,
  RunCodeRequest,
  RunCodeResult,
} from './execution.types';

export interface CodeRunner {
  readonly language: Language;
  readonly capability: LanguageCapability;
  execute(request: RunCodeRequest): Promise<RunCodeResult>;
}
