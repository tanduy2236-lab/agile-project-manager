import express from "express";
import {
    getBoard,
    createTask,
    updateTask,
    moveTask,
    deleteTask,
    createTaskColumn,
    updateTaskColumn,
    deleteTaskColumn,
} from "../controllers/task.controller.js";
import {
    getTaskDependencies,
    createTaskDependency,
    deleteTaskDependency,
} from "../controllers/taskDependency.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { requireProjectRole } from "../middlewares/projectRole.middleware.js";

const router = express.Router();
router.get(
    "/projects/:projectId/board",
    authenticate,
    requireProjectRole("OWNER", "ADMIN", "MEMBER"),
    getBoard
);

router.post(
    "/projects/:projectId/columns",
    authenticate,
    requireProjectRole("OWNER", "ADMIN", "MEMBER"),
    createTaskColumn
);

router.put(
    "/projects/:projectId/columns/:columnId",
    authenticate,
    requireProjectRole("OWNER", "ADMIN", "MEMBER"),
    updateTaskColumn
);

router.delete(
    "/projects/:projectId/columns/:columnId",
    authenticate,
    requireProjectRole("OWNER", "ADMIN", "MEMBER"),
    deleteTaskColumn
);

router.post(
    "/tasks",
    authenticate,
    createTask
);

router.put(
    "/tasks/:id",
    authenticate,
    updateTask
);

router.patch(
    "/tasks/:id/move",
    authenticate,
    moveTask
);

router.delete(
    "/tasks/:id",
    authenticate,
    deleteTask
);
router.get(
    "/tasks/:id/dependencies",
    authenticate,
    getTaskDependencies
);

router.post(
    "/tasks/:id/dependencies",
    authenticate,
    createTaskDependency
);

router.delete(
    "/tasks/:id/dependencies/:dependencyId",
    authenticate,
    deleteTaskDependency
);
export default router;