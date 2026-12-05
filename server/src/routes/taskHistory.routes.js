import express from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import {getTaskHistory,} from "../controllers/taskHistory.controller.js";
import { requireTaskProjectRole } from "../middlewares/projectRole.middleware.js";

const router = express.Router();

router.get(
    "/tasks/:taskId/history",
    authenticate,
    requireTaskProjectRole("OWNER", "ADMIN", "MEMBER"),
    getTaskHistory
);

export default router;