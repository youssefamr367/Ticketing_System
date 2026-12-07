import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { AppError } from "../error/appError";

export const MAX_DB_INT = 2147483647;

export async function validateBody<T extends object>(
  cls: new () => T,
  body: unknown,
  message = "Invalid request data",
): Promise<T> {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(message, 400);
  }
  const instance = plainToInstance(cls, body);
  const errors = await validate(instance, {
    whitelist: true,
    forbidNonWhitelisted: true,
    forbidUnknownValues: true,
  });
  // Check the original keys too: class-transformer may discard reserved keys.
  if (errors.length > 0 || Object.keys(body).some(key =>
    !Object.prototype.hasOwnProperty.call(instance, key))) {
    throw new AppError(message, 400);
  }
  return instance;
}

export function parseIntegerParam(
  value: unknown,
  field: string,
  min: number,
  max: number,
): number {
  if (typeof value !== "string" || !/^(0|[1-9][0-9]*)$/.test(value)) {
    throw new AppError(`Invalid ${field}`, 400);
  }
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < min || number > max) {
    throw new AppError(`Invalid ${field}`, 400);
  }
  return number;
}
