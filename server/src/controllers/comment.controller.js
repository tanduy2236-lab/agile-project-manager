import * as commentService from "../services/comment.service.js";

export const getTaskComments = async (req, res) => {
    try {
        const { taskId } = req.params;

        const page = req.query.page || 1;
        const limit = req.query.limit || 10;

        const result = await commentService.getTaskComments(
            taskId,
            req.user.userId,
            { page, limit }
        );

        return res.status(200).json(result);
    } catch (error) {
        return res.status(error.status || 500).json({
            message: error.message,
        });
    }
};
export const createTaskComment = async (req, res) => {
    try{
        const { taskId } = req.params;
        const { content } = req.body;

        const comment =
            await commentService.createTaskComment(
                taskId,
                req.user.userId,
                content
            );

        return res.status(201).json(comment);
    }catch(error){
        return res.status(error.status || 400).json({
            message: error.message,
        });
    }
};
export const updateTaskComment = async (req, res) => {
    try {
        const { id } = req.params;
        const { content } = req.body;

        const comment =
            await commentService.updateTaskComment(
                id,
                req.user.userId,
                content
            );

        return res.status(200).json(comment);
    } catch (error) {
        return res.status(error.status || 400).json({
            message: error.message,
        });
    }
};
export const deleteTaskComment = async (req, res) => {
    try {
        const { id } = req.params;

        const result =
            await commentService.deleteTaskComment(
                id,
                req.user.userId
            );

        return res.status(200).json(result);
    }catch(error){
        return res.status(error.status || 400).json({
            message: error.message,
        });
    }
};