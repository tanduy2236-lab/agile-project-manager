
import express from "express";

import {
    getProjectActivitiesController,
} from "../controllers/activity.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";
import { requireProjectRole } from "../middlewares/projectRole.middleware.js";

const router = express.Router();

router.get(
    "/projects/:projectId/activities",
    authenticate,
    requireProjectRole("OWNER", "ADMIN", "MEMBER"),
    getProjectActivitiesController
);

export default router;
