import { Transform } from "class-transformer";
import {
  IsDate,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from "class-validator";

export class CreateEventsDTO {
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  title!: string;

  @IsInt()
  @Min(1)
  @Max(2147483647)
  venue_id!: number;

  @IsNotEmpty()
  @IsDate()
  start_time!: Date;

  @IsNotEmpty()
  @IsDate()
  end_time!: Date;
}
