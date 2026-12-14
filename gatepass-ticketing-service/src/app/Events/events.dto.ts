import { Transform } from "class-transformer";
import {
  IsISO8601, IsInt, IsNotEmpty, IsString, Matches, Max, MaxLength, Min,
} from "class-validator";
import { EventStatus } from "./status.enum";

// Require a complete date-time with explicit UTC or numeric timezone.
const EVENT_DATE_TIME = /^(?!0000)\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;

export class CreateEventsDTO {
  @Transform(({ value }) => typeof value === "string" ? value.trim() : value)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @IsInt()
  @Min(1)
  @Max(2147483647)
  venue_id!: number;

  @IsString()
  @IsISO8601({ strict: true, strictSeparator: true })
  @Matches(EVENT_DATE_TIME)
  start_time!: string;

  @IsString()
  @IsISO8601({ strict: true, strictSeparator: true })
  @Matches(EVENT_DATE_TIME)
  end_time!: string;
}

// API response for an event together with its venue.
export interface EventDetailsResponseDTO {
  id: number;
  title: string;
  start_time: string;
  end_time: string;
  status: string;
  venue: {
    id: number;
    name: string;
    city: string;
    capacity: number;
  };
  created_at: string;
  updated_at: string;
}

export interface EventFiltersDTO {
  venue_id?: number;
  status?: EventStatus;
  city?: string;
  search?: string;
  fromDate?: Date;
  toDate?: Date;
  limit: number;
  offset: number;
  
}