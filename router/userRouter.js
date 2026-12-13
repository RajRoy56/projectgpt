import express from "express";
import { signup, login, profile, logout,deleteAccount } from "../controller/userController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const userRouter = express.Router();

// user router should handle the 
// login signup viewprofile dleteprofile
userRouter.post("/signup",signup);
userRouter.post("/login",login);
userRouter.get("/profile",authMiddleware, profile);
userRouter.delete("/profile",authMiddleware, logout);
userRouter.delete("/account",authMiddleware,deleteAccount);

export default userRouter;