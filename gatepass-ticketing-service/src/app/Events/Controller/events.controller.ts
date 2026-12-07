import type { NextFunction, Response, Request } from "express";
import { validateBody } from "../../../lib/validation/validate";
import { CreateEventsDTO } from "../events.dto";
import { eventsService, EventsService } from "../Service/events.service";

export class EventsController {
  constructor(private readonly EventsService: EventsService) {}

  CreateEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await validateBody(
        CreateEventsDTO,
        req.body,
        "Invalid event data",
      );
      const event = await this.EventsService.CreateEvent(data);
      res.status(201).json(event);
    } catch (error) {
      next(error);
    }
  };

  GetEventById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const event = await this.EventsService.GetEventById(
        Number(req.params.id),
      );
      res.status(200).json(event);
    } catch (error) {
      next(error);
    }
  };
}

export const eventsController = new EventsController(eventsService);
