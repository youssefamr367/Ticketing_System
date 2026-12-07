import { db } from "../../../lib/database/knex";
import { AppError } from "../../../lib/error/appError";
import { Events } from "../Entity/events.entity";
import type { CreateEventsDTO, EventDetailsResponseDTO } from "../events.dto";
import {
  CreateEvent,
  GetEventById,
  HasOverlappingEvent,
  LockVenueForScheduling,
} from "../Repo/events.repo";

export class EventsService {
  CreateEvent = async (data: CreateEventsDTO): Promise<Events> => {
    const start = new Date(data.start_time);
    const end = new Date(data.end_time);
    if (
      !Number.isFinite(start.getTime()) ||
      !Number.isFinite(end.getTime()) ||
      end.getTime() <= start.getTime()
    ) {
      throw new AppError("End time must be after start time", 400);
    }

    const trx = await db.transaction();

    try {
      // Serialize scheduling at the same venue. The lock also prevents
      // the venue from being deleted before the insert completes.
      if (!(await LockVenueForScheduling(data.venue_id, trx))) {
        throw new AppError("Venue not found", 404);
      }

      if (await HasOverlappingEvent(data.venue_id, start, end, trx)) {
        throw new AppError("Event time overlaps with an existing event", 409);
      }

      const event = await CreateEvent(
        data.title,
        data.venue_id,
        start,
        end,
        trx,
      );
      await trx.commit();
      return event;
    } catch (error) {
      if (!trx.isCompleted()) {
        await trx.rollback();
      }
      throw error;
    }
  };

  GetEventById = async (id: number): Promise<EventDetailsResponseDTO> => {
    const row = await GetEventById(id);
    if (!row) {
      throw new AppError("Event not found", 404);
    }

    return {
      id: row.id,
      title: row.title,
      start_time: row.start_time.toISOString(),
      end_time: row.end_time.toISOString(),
      status: row.status,
      venue: {
        id: row.venue_id,
        name: row.venue_name,
        city: row.venue_city,
        capacity: row.venue_capacity,
      },
      created_at: row.created_at.toISOString(),
      updated_at: row.updated_at.toISOString(),
    };
  };
}

export const eventsService = new EventsService();
