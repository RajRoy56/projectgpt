import Message from "../model/messageSchema.js";
import Chat from "../model/chatSchema.js";
import { mongoose } from "mongoose";
import { generateAIResponse } from "../services/openRouterService.js";
import { updateSummaryIfNeeded } from "../services/summaryService.js";
import { buildMessagesForAI } from "../utils/chatContext.js";
import {
  resetUsageIfNeeded,
  hasTokenLimitReached,
  addUserTokenUsage,
} from "../utils/userUsage.js";
import { addChatTokenUsage } from "../utils/tokenUsage.js";



export const getMessage= async(req,res) =>{
    // first find the chat id
    try{
        const {chatId} = req.params;

        const chat = await Chat.findOne({
            _id : chatId,
            userId : req.user._id
        });
        
        if(!chat){
            return res.status(404).json({
                message: "user data not found"
            });
        }

        const messages = await Message.find({
             chatId : chat._id,
        });
        
        res.status(200).json({
            message: "Messages fetched successfully",
            chat: {
                id: chat._id,
                topic: chat.topic,
                model: chat.model
            },
            messages
        });
       
    }
    catch(err){
        console.log(err);
        res.status(500).json({
            message:"internal server error"
        })
    } 

}

export const sendMessage = async (req,res)=>{
    try{
        const chatId = req.params.chatId;
        const { content, model: selectedModel } = req.body;
        //check even if chat id is valid ya koi fek raha hai
        if(!content || content.trim() === ""){
            return res.status(400).json({
                message:"message content is required"
            });
        }

        await resetUsageIfNeeded(req.user);

        if (hasTokenLimitReached(req.user)) {
            return res.status(429).json({
                message: "Token limit reached. Please try after some time.",
                usage: req.user.usage,
             });
        }
        // if chatid esists
        let chat;
        if(chatId){

            if(!mongoose.Types.ObjectId.isValid(chatId)){
                return res.status(400).json({message:"chat id is not valid"});
            }

            chat = await Chat.findOne({
                _id : chatId,
                userId: req.user._id
            });

            if(!chat){
                return res.status(404).json({message: " message no found"});
            }
        }
        // chatId does not exit means its a new chat
        // so first create a new chat and add the message to it
        else{
            if (!selectedModel) {
                return res.status(400).json({
                    message: "Model is required for new chat"
                });
            }

          
            chat = await Chat.create({
                userId: req.user._id,
                model: selectedModel,
                topic: content.trim().slice(0, 40),
            });

        }

        const oldMessages = await Message.find({
        chatId: chat._id,
        })
            .sort({ createdAt: 1 })
            .skip(chat.summarizedTillMessageNumber);


        const messagesForAI = buildMessagesForAI({
        chat,
        oldMessages,
        currentMessage: content.trim(),
        });

        const { aiReply, usage } = await generateAIResponse({
        model: chat.model,
        messages: messagesForAI,
        });

        const userMessageNumber = chat.messageCount + 1;

        const userMessage = await Message.create({
        chatId: chat._id,
        userId: req.user._id,
        messageNumber: userMessageNumber,
        role: "user",
        content: content.trim()
        });


        const assistantMessage = await Message.create({
        chatId: chat._id,
        role: "assistant",
        content: aiReply,
        userId: req.user._id,
        usage,
        });

        // If topic is still default, update it from first message
        if (chat.topic === "New chat") {
        chat.topic = content.trim().slice(0, 40);
        }
        // update metadata
        chat.messageCount += 2;
        await chat.save();

        await addChatTokenUsage(chat, usage);
        await addUserTokenUsage(req.user, usage.totalTokens);

        res.status(201).json({
        message: "Message sent successfully",
        chatId: chat._id,
        reply: aiReply,
        usage,
        userMessage,
        assistantMessage,
        });

        updateSummaryIfNeeded(chat._id).catch((err) => {
            console.log("Summary update failed:", err.message);
        });

    }
    catch(err){
        console.log(err);
        res.status(500).json({message: "internal server error"});
    }
}
