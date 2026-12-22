import express from "express";
import authUserMiddleware from "../middlewares/authUserMiddleware.js";
import { getMessages, sendMessage, deleteMessage } from "../controllers/messageController.js";

const messageRouter = express.Router();

messageRouter.use(authUserMiddleware);

messageRouter.post("/", sendMessage);
messageRouter.get("/:chatId", getMessages);
messageRouter.post("/:chatId", sendMessage);
messageRouter.delete("/:chatId/:messageId", deleteMessage);

export default messageRouter;
