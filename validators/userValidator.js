import {z} from "zod";

export const signupSchema =z.object({
   name: z.string().trim().min(3).max(30),
   email: z.preprocess(
        (val) => typeof val === "string" ? val.trim().toLowerCase() : "",
        z.email("Email must be a valid email address")
    ),

    password: z.string()
               .min(6 , "Password must be at least 6 characters long")
               .max(100, "Password must be at most 100 characters long")
               .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
               .regex(/[a-z]/, "Password must contain at least one lowercase letter")
               .regex(/[0-9]/, "Password must contain at least one number")
               .regex(/[\W_]/, "Password must contain at least one special character"),   
    age: z.number().int()
          .min(18, "Age must be at least 18")
          .max(100, "Age must be at most 100")
          .optional(),    

});
export const loginSchema = z.object({
  email: z.preprocess((value)=>
        typeof value === "string" ? value.trim().toLowerCase(): "",
        z.email("Email must be valid")
    ),


    password: z.string()
               .min(6 , "Password must be at least 6 characters long")
               .max(100, "Password must be at most 100 characters long")
               .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
               .regex(/[a-z]/, "Password must contain at least one lowercase letter")
               .regex(/[0-9]/, "Password must contain at least one number")
               .regex(/[\W_]/, "Password must contain at least one special character"),
});     
