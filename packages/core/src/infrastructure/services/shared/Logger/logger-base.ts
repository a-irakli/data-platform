import { type Logger } from "pino";
import { type ILoggerBase } from "../../..";
import { createLogger } from "./";

export abstract class LoggerBase implements ILoggerBase {
  protected abstract readonly loggerComponentName: string;

  _getOrCreateLogger(logger?: Logger): Logger {
    const base = logger || createLogger();

    return base.child({ component: this.loggerComponentName });
  }
}
