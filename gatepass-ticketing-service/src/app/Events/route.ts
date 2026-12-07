import { Router } from "express";
import { eventsController } from "./Controller/events.controller";

export const EventsRouter = Router();

EventsRouter.post("/", eventsController.CreateEvent);
EventsRouter.get("/:id", eventsController.GetEventById);
