
import jwt from "jsonwebtoken";

export const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            code: "TOKEN_MISSING",
            error: "Authorization header missing"
        });
    }

    if (!authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            code: "INVALID_TOKEN_FORMAT",
            error: "Invalid authorization header format"
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;
        next();

    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                code: "TOKEN_EXPIRED",
                error: "Your session has expired. Please log in again."
            });
        }

        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({
                code: "INVALID_TOKEN",
                error: "Invalid authentication token."
            });
        }

        return res.status(401).json({
            code: "AUTHENTICATION_FAILED",
            error: "Authentication failed."
        });
    }
};
