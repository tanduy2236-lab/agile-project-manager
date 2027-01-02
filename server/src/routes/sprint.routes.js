import { validateBody } from "../utils/validate.js";
import { createSprintSchema, updateSprintSchema } from "../validators/schemas.js";
import express from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import sprintController from "../controllers/sprint.controller.js";
import * as sprintAnalyticsController
    from "../controllers/sprintAnalytics.controller.js";
import { requireProjectRole } from "../middlewares/projectRole.middleware.js";
const router = express.Router();

router.use(authenticate);

router.get(
    "/projects/:projectId/sprints",
    requireProjectRole("OWNER", "ADMIN", "MEMBER"),
    sprintController.getSprintsByProject
);

router.get(
    "/sprints/:id",
    sprintController.getSprintById
);

router.patch(
    "/sprints/:id/start",
    sprintController.startSprint
);

router.patch(
    "/sprints/:id/complete",
    sprintController.completeSprint
);
router.post(
    "/projects/:projectId/sprints",
    requireProjectRole("OWNER", "ADMIN"),
    validateBody(createSprintSchema),
    sprintController.createSprint
);
router.put(
    "/sprints/:id",
    validateBody(updateSprintSchema),
    sprintController.updateSprint
);
router.get(
    "/projects/:projectId/sprints/:sprintId/analytics",
    requireProjectRole("OWNER", "ADMIN", "MEMBER"),
    sprintAnalyticsController.getSprintAnalytics
);
router.delete("/sprints/:id", sprintController.deleteSprint);
export default router;