import express from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { getSprintBurndown } from "../controllers/burndown.controller.js";
import { requireProjectRole } from "../middlewares/projectRole.middleware.js";
const router = express.Router();
router.get(
    "/projects/:projectId/sprints/:sprintId/burndown",
    authenticate,
    requireProjectRole("OWNER", "ADMIN", "MEMBER"),
    getSprintBurndown
);

export default router;