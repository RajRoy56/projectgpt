import express from "express";
import {getMessage, sendMessage} from "../controller/messageController.js"
import authMiddleware from "../middleware/authMiddleware.js";

const messageRouter = express.Router();


messageRouter.use(authMiddleware);

messageRouter.post("/", sendMessage);
messageRouter.get("/:chatId", getMessage);
messageRouter.post("/:chatId",sendMessage);


export default messageRouter;
