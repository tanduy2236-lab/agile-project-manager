
import * as taskDependencyService from "../services/taskDependency.service.js";

export const getTaskDependencies = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        const result = await taskDependencyService.getTaskDependencies(
            id,
            userId
        );

        return res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        return res.status(error.status || 500).json({
            success: false,
            message: error.message,
        });
    }
};

export const createTaskDependency = async (req, res) => {
    try {
        const { id } = req.params;
        const { dependsOnTaskId } = req.body;
        const userId = req.user.userId;

        const result =
            await taskDependencyService.createTaskDependency(
                id,
                dependsOnTaskId,
                userId
            );

        return res.status(201).json({
            success: true,
            ...result,
        });
    } catch (error) {
        return res.status(error.status || 500).json({
            success: false,
            message: error.message,
        });
    }
};

export const deleteTaskDependency = async (req, res) => {
    try {
        const { id, dependencyId } = req.params;
        const userId = req.user.userId;

        const result =
            await taskDependencyService.deleteTaskDependency(
                id,
                dependencyId,
                userId
            );

        return res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        return res.status(error.status || 500).json({
            success: false,
            message: error.message,
        });
    }
};
