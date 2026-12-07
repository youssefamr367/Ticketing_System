import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.raw(`
    CREATE TABLE events (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      venue_id INT NOT NULL,
      start_time TIMESTAMPTZ NOT NULL,
      end_time TIMESTAMPTZ NOT NULL,
      status VARCHAR(50) NOT NULL
        CONSTRAINT events_status_check CHECK (status IN ('draft', 'published', 'cancelled')),
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT events_time_order_check CHECK (end_time > start_time),
      CONSTRAINT events_venue_fk FOREIGN KEY (venue_id)
        REFERENCES venues(id) ON DELETE RESTRICT
    );
    CREATE INDEX idx_events_venue_id ON events (venue_id);
    CREATE INDEX idx_events_active_venue_start
      ON events (venue_id, start_time) WHERE status <> 'cancelled';
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw("DROP TABLE events");
}
