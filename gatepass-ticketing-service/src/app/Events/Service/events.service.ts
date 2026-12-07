import { Events } from "../Entity/events.entity";
import { CreateEventsDTO } from "../events.dto";
import { CreateEvent, GetEventbyVenueId } from "../Repo/events.repo";

export class EventsService {
  CreateEvent = async (data: CreateEventsDTO): Promise<Events> => {
    const venues = await GetEventbyVenueId(data.venue_id);

    venues.forEach((venue) => {
      if (
        (data.start_time >= venue.start_time &&
          data.start_time <= venue.end_time) ||
        (data.end_time >= venue.start_time &&
          data.end_time <= venue.end_time) ||
        (data.start_time <= venue.start_time && data.end_time >= venue.end_time)
      ) {
        throw new Error(
          "Event time overlaps with an existing event at the same venue.",
        );
      }
    });

    const event = await CreateEvent(
      data.title,
      data.venue_id,
      data.start_time,
      data.end_time,
    );
    return event;
  };
}

export const eventsService = new EventsService();
