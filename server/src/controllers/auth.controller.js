import { errorStatus, publicMessage } from "../utils/errors.js";
import * as authService from "../services/auth.service.js";
export const register = async (req, res) => {
    try {
        const result = await authService.register(req.body);
        res.status(201).json(result);
    } catch (error) {
        res.status(errorStatus(error, 400)).json({ error: publicMessage(error) });
    }
};

export const login = async (req, res) => {
    try {
        const result = await authService.login(req.body);
        const cookieOptions = {
            httpOnly: true,
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            secure: process.env.NODE_ENV === "production",
            path: "/",
        };

        res.cookie("accessToken", result.accessToken, cookieOptions);
        return res.status(200).json(result);
    } catch (error) {
        console.error("Login error:", error);

        if (
            error.message === "Email and password are required" ||
            error.message === "Invalid email or password"
        ) {
            return res.status(401).json({
                error: "Invalid email or password"
            });
        }

        return res.status(500).json({
            error: "Đăng nhập thất bại."
        });
    }
};

export const me = async (req, res) => {
    try {
        const result = await authService.me(req.user);
        res.status(200).json(result);
    } catch (error) {
        res.status(errorStatus(error, 400)).json({ error: publicMessage(error) });
    }
};
export const logout = async (req, res) => {
    try {
        await authService.logout(req.user);
        res.clearCookie("accessToken", {
            path: "/",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            secure: process.env.NODE_ENV === "production",
        });
        res.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
        res.status(errorStatus(error, 400)).json({ error: publicMessage(error) });
    }
};



