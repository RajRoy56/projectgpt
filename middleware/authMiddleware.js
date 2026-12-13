import jwt from "jsonwebtoken";
import User from "../model/userSchema.js";

//how to fetch cookie from the req
// I have already applied the cookie parser so it will be inside req.cookie
//once I get the cookie I have to sign it with my private key to get the payload

 const authMiddleware =  async (req,res,next)=>{

    try{

         const token = req.cookies?.jwt;

         if(!token){
            return res.status(401).json({
                message:"unauthorized user, please login first"
            })
         }
         if(!process.env.JWT_SECRET){
            throw new Error("secret key is not there")
         }
            //now verify the token 
         const payload = jwt.verify(token , process.env.JWT_SECRET);

        //find user by the id which is in the payload
        const user =  await User.findById(payload.id);

        if(!user){
            return res.status(400).json({
                message:"user does not exist"
            });
        }

        // make a new object inside req to put user in that so that anyone can use it

        req.user = user;
        next();
    }
    catch(error){
        res.status(401).json({
            message:"invalid or expired token login again"
        })
    }
   

}

export default authMiddleware;
