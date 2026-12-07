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

export type EventWithVenueRow = EventsRow & {
  venue_name: string;
  venue_city: string;
  venue_capacity: number;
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
): Promise<EventWithVenueRow | null> {
  const row = await conn<EventsRow>("events")
    .join("venues", "events.venue_id", "venues.id")
    .select(
      ...eventsColumns.map(column => `events.${column}`),
      "venues.name as venue_name",
      "venues.city as venue_city",
      "venues.capacity as venue_capacity",
    )
    .where("events.id", id)
    .first<EventWithVenueRow>();

  return row ?? null;
}
