import express from "express";
import cookieParser from "cookie-parser";
import 'dotenv/config';
import connectDb from "./config/database.js";
import userRouter from "./router/userRouter.js";
import messageRouter from "./router/messageRouter.js";
import chatRouter from "./router/chatRouter.js";


//make a server 
const app = express();

app.use(express.json());
app.use(cookieParser());

app.get("/",(req,res)=>{
    res.status(200).send("server is running");
});
 
// route the request accordingly
app.use("/user",userRouter);
app.use("/msg",messageRouter);
app.use("/chat",chatRouter);

const startServer = async()=>{
    try {
        await connectDb();
        app.listen(process.env.PORT || 3000, () => {
            console.log(`Server is running on port ${process.env.PORT || 3000}`);
        });
    } catch (error) {
        console.error("Error starting server:", error);
    }
}

startServer();