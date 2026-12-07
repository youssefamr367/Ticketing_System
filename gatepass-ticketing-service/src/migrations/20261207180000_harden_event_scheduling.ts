import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // Legacy timestamp values are assumed to represent UTC wall-clock times.
  await knex.raw(`
    ALTER TABLE events
      ALTER COLUMN start_time TYPE TIMESTAMPTZ USING start_time AT TIME ZONE 'UTC',
      ALTER COLUMN end_time TYPE TIMESTAMPTZ USING end_time AT TIME ZONE 'UTC';
    CREATE INDEX IF NOT EXISTS idx_events_venue_id ON events (venue_id);
    CREATE INDEX IF NOT EXISTS idx_events_start_time ON events (start_time, end_time);
    CREATE INDEX idx_events_active_venue_start
      ON events (venue_id, start_time) WHERE status <> 'cancelled';
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(`
    DROP INDEX IF EXISTS idx_events_active_venue_start;
    DROP INDEX IF EXISTS idx_events_start_time;
    DROP INDEX IF EXISTS idx_events_venue_id;
    ALTER TABLE events
      ALTER COLUMN start_time TYPE TIMESTAMP USING start_time AT TIME ZONE 'UTC',
      ALTER COLUMN end_time TYPE TIMESTAMP USING end_time AT TIME ZONE 'UTC';
  `);
}
