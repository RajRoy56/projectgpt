import mongoose from "mongoose";

const connectDB= async ()=>{
        if(!process.env.MONGOURI) throw new Error("MONGOURI is not defined in environment variables");

        await mongoose.connect(process.env.MONGOURI);
        console.log("mongoose coneected sucessfully");
}

export default connectDB;
