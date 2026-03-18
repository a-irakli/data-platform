import { ZodError } from "zod";

export function handleEnvironmentValidationError(error: ZodError): never {
  const formatted = error.format();
  console.error("Invalid environment configuration:", JSON.stringify(formatted, null, 2));
  process.exit(1);
}
