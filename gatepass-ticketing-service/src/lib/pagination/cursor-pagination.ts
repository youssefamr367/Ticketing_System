export interface PaginationParams {
  cursor?: string;
  limit: number;
  sortBy: string;
  sortOrder: "asc" | "desc";
}

export interface FilterParams {
  field: string;
  operator: "eq" | "gt" | "lt" | "gte" | "lte" | "like" | "in";
  value:string | number | (string | number)[];
}

//capacity >= 5000

export interface PaginationMeta{
    nextCursor: string | null;
    hasMore: boolean;
    count: number;
}