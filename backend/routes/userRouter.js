import express from "express";
import { signup, login, logout, profile, getUsage } from "../controllers/userController.js";
import authUserMiddleware from "../middlewares/authUserMiddleware.js";

const userRouter = express.Router();

userRouter.post("/signup", signup);
userRouter.post("/login", login);
userRouter.post("/logout", logout);
userRouter.get("/logout", logout);
userRouter.get("/profile", authUserMiddleware, profile);
userRouter.get("/usage", authUserMiddleware, getUsage);

export default userRouter;
