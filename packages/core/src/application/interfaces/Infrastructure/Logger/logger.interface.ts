import { type Logger } from "pino";

export interface ILoggerBase {
  _getOrCreateLogger(logger?: Logger): Logger;
}
