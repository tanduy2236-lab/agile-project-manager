import { errorStatus, publicMessage } from "../utils/errors.js";
import * as taskHistoryService from "../services/taskHistory.service.js";

export const getTaskHistory = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { page = 1, limit = 10 } = req.query;

        const history = await taskHistoryService.getTaskHistory(
            taskId,
            req.user.userId,
            { page, limit }
        );

        return res.status(200).json(history);
    } catch (error) {
        console.error("Get task history error:", error);

        return res.status(errorStatus(error, 500)).json({
            message: publicMessage(error),
        });
    }
};