import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getChats, createChat, getChatById, deleteChat, getRecentChats } from "../controller/chatController.js";

const chatRouter = express.Router();

chatRouter.use(authMiddleware);

chatRouter.get("/get", getChats);
chatRouter.post("/create", createChat);
chatRouter.get("/:chatId", getChatById);
chatRouter.delete("/:chatId", deleteChat);
chatRouter.get("/recentChat", getRecentChats);

export default chatRouter;
