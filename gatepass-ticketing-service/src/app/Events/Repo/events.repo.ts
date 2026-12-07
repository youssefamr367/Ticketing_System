import type { Knex } from "knex";
import { Events } from "../Entity/events.entity";
import { db } from "../../../lib/database/knex";

const eventsColumns = [
  "id",
  "title",
  "venue_id",
  "start_time",
  "end_time",
  "status",
  "created_at",
  "updated_at",
];

type EventsRow = {
  id: number;
  title: string;
  venue_id: number;
  start_time: Date;
  end_time: Date;
  status: string;
  created_at: Date;
  updated_at: Date;
};

function toEntity(row: EventsRow): Events {
  return new Events(row);
}

export async function CreateEvent(
  title: string,
  venue_id: number,
  start_time: Date,
  end_time: Date,
  conn: Knex = db,
): Promise<Events> {
  const [row] = await conn("events")
    .insert({
      title,
      venue_id,
      start_time: start_time.toISOString(),
      end_time: end_time.toISOString(),
      status: "draft",
    })
    .returning(eventsColumns);
  return toEntity(row);
}

export async function HasOverlappingEvent(
  venue_id: number,
  start_time: Date,
  end_time: Date,
  conn: Knex = db,
): Promise<boolean> {
  const row = await conn("events")
    .select("id")
    .where({ venue_id })
    .whereNot("status", "cancelled")
    .where("start_time", "<", end_time.toISOString())
    .where("end_time", ">", start_time.toISOString())
    .first();
  return row !== undefined;
}

export async function LockVenueForScheduling(
  venue_id: number,
  trx: Knex.Transaction,
): Promise<boolean> {
  const venue = await trx("venues")
    .select("id")
    .where({ id: venue_id })
    .forUpdate()
    .first();
  return venue !== undefined;
}

export async function GetEventById(
  id: number,
  conn: Knex = db,
): Promise<Events | null> {
  const row = await conn("events")
    .select("*")
    .join("venues", "events.venue_id", "venues.id")
    .where("events.id", id)
    .first();
  return row ? toEntity(row) : null;
}
