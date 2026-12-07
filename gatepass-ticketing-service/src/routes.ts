import { Router } from "express";
import { healthRouter } from "./app/Health/router";
import { venueRouter } from "./app/Venue/route";
import { EventsRouter } from "./app/Events/route";

export const routes = Router();

routes.use("/health", healthRouter);
routes.use("/venues", venueRouter);

routes.use("/events", EventsRouter);
