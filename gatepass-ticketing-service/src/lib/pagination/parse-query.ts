//GET /api/events?limit=10&sortBy=title&sortOrder=desc

// wants
// {
//   limit: 10,
//   sortBy: "title",
//   sortOrder: "desc"
// }

import { AppError } from "../error/appError";
import { FilterParams, PaginationParams } from "./cursor-pagination";

export function parsePaginationQuery(
  query: Record<string, unknown>,
  allowedSortBy: string[],
): PaginationParams {
  // Validate limit
  const rawLimit = query.limit;

  if (rawLimit !== undefined) {
    if (typeof rawLimit !== "string" || !/^[1-9][0-9]*$/.test(rawLimit)) {
      throw new AppError("Invalid limit", 400);
    }
  }

  const limit = rawLimit === undefined ? 20 : Number(rawLimit);

  if (limit > 100) {
    throw new AppError("Limit cannot exceed 100", 400);
  }

  // Validate sortBy
  const sortBy = query.sortBy === undefined ? "id" : query.sortBy;

  if (typeof sortBy !== "string" || !allowedSortBy.includes(sortBy)) {
    throw new AppError("Invalid sortBy", 400);
  }

  const sortOrder = query.sortOrder === undefined ? "asc" : query.sortOrder;

  if (sortOrder !== "asc" && sortOrder !== "desc") {
    throw new AppError("Invalid sortOrder", 400);
  }

  const cursor = query.cursor === undefined ? undefined : query.cursor;

  if (cursor !== undefined) {
    if (typeof cursor !== "string") {
      throw new AppError("Invalid cursor", 400);
    }

    if (cursor.trim().length === 0) {
      throw new AppError("Cursor cannot be empty", 400);
    }

    if (cursor.length > 2048) {
      throw new AppError("Cursor is too long", 400);
    }
  }
  return {
    cursor,
    limit,
    sortBy,
    sortOrder,
  };
}

// GET /api/events?filter[status][eq]=published&filter[venue_id][eq]=5

// {
//   status: {
//     eq: "published"
//   },
//   venue_id: {
//     eq: "5"
//   }
// }

export function parseFilters(
  query: Record<string, unknown>,
  allowedFields: string[],
): FilterParams[] {
  const filters: FilterParams[] = [];
  const rawFilters = query.filter;

  // No filters provided
  if (rawFilters === undefined) {
    return filters;
  }

  // Validate filters structure
  if (
    rawFilters === null ||
    typeof rawFilters !== "object" ||
    Array.isArray(rawFilters)
  ) {
    throw new AppError("Invalid filters", 400);
  }

  const allowedOperators = ["eq", "gt", "lt", "lte", "gte", "like", "in"];

  for (const [field, fieldFilters] of Object.entries(rawFilters)) {
    // Validate field
    if (!allowedFields.includes(field)) {
      throw new AppError(`Invalid filter field: ${field}`, 400);
    }

    // Validate fieldFilters structure
    if (
      fieldFilters === null ||
      typeof fieldFilters !== "object" ||
      Array.isArray(fieldFilters)
    ) {
      throw new AppError(`Invalid filter for ${field}`, 400);
    }

    for (const [operator, value] of Object.entries(fieldFilters)) {
      // Validate operator
      if (!allowedOperators.includes(operator)) {
        throw new AppError(
          `Invalid operator for field ${field}: ${operator}`,
          400,
        );
      }

      // Validate value before normalization
      if (typeof value !== "string" || value.trim() === "") {
        throw new AppError(`Invalid value for ${field}`, 400);
      }

      let normalizedValue: string | string[] = value;

      // Normalize the IN operator
      if (operator === "in") {
        normalizedValue = value.split(",").map((v) => v.trim());

        if (normalizedValue.some((v) => v === "")) {
          throw new AppError(`Invalid IN values for ${field}`, 400);
        }
      }

      filters.push({
        field,
        operator: operator as FilterParams["operator"],
        value: normalizedValue,
      });
    }
  }

  return filters;
}


//outerloop
// field
// status

// fieldFilters
// { eq: "published" }

// Inner loop
// operator: "eq"

// value: "published"