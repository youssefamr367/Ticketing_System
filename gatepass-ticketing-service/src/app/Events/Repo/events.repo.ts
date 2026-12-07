import { Knex } from "knex";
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

function toEntity(row: any): Events {
  return new Events(row);
}

export async function CreateEvent(
  title: string,
  venue_id: number,
  start_time: Date,
  end_time: Date,
  conn: Knex = db,
): Promise<Events> {
  const [row] = await db("events")
    .insert({ title, venue_id, start_time, end_time, status: "draft" })
    .returning(eventsColumns);
  return toEntity(row);
}

export async function GetEventbyVenueId(
  venue_id: number,
  conn: Knex = db,
): Promise<Events[]> {
  const rows = await db("events")
    .select(eventsColumns)
    .where("venue_id", venue_id);
  return rows.map(toEntity);
}
