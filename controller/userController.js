import express from "express";
import jwt from "jsonwebtoken";
import User from "../model/userSchema.js";
import bcrypt from "bcrypt";
import { signupSchema, loginSchema } from "../validators/userValidator.js";
import Message from "../model/messageSchema.js";
import Chat from "../model/chatSchema.js"

const createToken = (id) => {
    if(!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not defined in environment variables");
    }
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "3d",
  });
}

const cookieOptions = {
    httpOnly: true,
    secure: false,
    maxAge: 3 * 24 * 60 * 60 * 1000, // 3 days
};

// login 
export const login = async (req, res) => {
    try{
        const result = loginSchema.safeParse(req.body);
        if(!result.success) {
            return res.status(400).json({ error: result.error.errors });
        }
        const { email, password } = result.data;
        const user = await User.findOne({ email });
        if(!user){
            return res.status(400).json({
                message:"user does not exist"
            })
        }
        const passwordMatches = await bcrypt.compare(password, user.password);
        if (!passwordMatches) return res.status(400).json({ message: "Invalid email or password" });
        //create token and sent it in the cookie
        const token = createToken(user._id);
        res.cookie("jwt", token, cookieOptions);
        const safeUser = user.toObject();
        delete safeUser.password;
        res.status(200).json({ message: "Login successful", user: safeUser });
    }
    catch (error) {
        res.status(500).json({ error: "Internal server error" });
    }
}

// signup
export const signup = async (req, res) => {
    try {

        //check if all fields are provided
        const result = signupSchema.safeParse(req.body);
        if(!result.success) {
            return res.status(400).json({ error: result.error.errors });
        }
        
        const { name,age, email, password } = result.data;
       
        //check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: "Email already exists" });
        }
        //hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        //create user
        const user = await User.create({
            name,
            age,
            email,
            password: hashedPassword,
        });

        //create token
        const token = createToken(user._id);
        //send token in cookie
        res.cookie("jwt", token, cookieOptions);
        
        const safeUser = user.toObject();
        delete safeUser.password;
        res.status(201).json({ message: "User created successfully", user: safeUser });
        
    }
    
    catch (error) {
            res.status(500).json({ error: "Internal server error" });
    }

}

//profile
export const profile = (req, res) => {
    try {
        const user = req.user; 
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        res.status(200).json({ message: "Profile retrieved successfully", user });
    }
    catch (error) {
        res.status(500).json({ error: "Internal server error" });
    }
}

//logout
export const logout = (req, res) => {
    try {
        res.clearCookie("jwt", cookieOptions);
        res.status(200).json({ message: "Logout successful" });
    }
    catch (error) {
        res.status(500).json({ error: "Internal server error" });
    }
}

// delete account
export const deleteAccount = async (req,res) =>{
    try{
        const user = req.user;
        // if the user does not exist no point to delete it
        if(!user){
            return res.status(404).json({error: "user not found"});
        }
        const id = req.user._id;
        //now delete msg on the basis of id
        await Message.deleteMany({userId : id});
        //now delete the chat on the basis of id
        await Chat.deleteMany({userId : id});
        //finally delete the user
        const deletedUser = await User.findByIdAndDelete(id);

        // clear the cookie 
        res.clearCookie("jwt", {
                httpOnly: true,
                secure: false,
                maxAge: 3 * 24 * 60 * 60 * 1000, // 3 days
        });

        res.status(200).json({
            message:"user deleted succesfully",
            deletedUser
        });

    }
    catch(err){
        console.log(err);
        res.status(500).send("internal server error");
    }
}
