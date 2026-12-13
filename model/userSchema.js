
import mongoose from "mongoose";

//name age email password uses token_limit reset_at
const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
        minLength:3,
        maxLength:30
    },
    age:{
        type: Number,
        min:10,
        max:100,
    },
    email:{
        type:String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    password:{
        type:String,
        required: true,
    },
    uses:{
        tokenUsed:{
            type:Number,
            default:0
        },
        tokenLimit:{
            type:Number,
            default:0
        },
        totalTokenUsed:{
            type:Number,
            default:0
        },
        resetAt:{
            type:Date,
            default: ()=> new Date(Date.now()+ 5 * 60 *60 * 1000)
        }
    }
},{timestamps:true});

const User = mongoose.model("User",userSchema);

export default User;
