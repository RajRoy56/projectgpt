
import Chat from "../model/chatSchema.js";
import Message from "../model/messageSchema.js";
//getChats getChatsById deleteChat  createChat
export const getChats = async (req,res)=>{
    try {
        const chats = await Chat.find({ userId: req.user._id })
                    .sort({updatedAt:-1});
        res.json(chats);
    } catch (error) {
        console.error("Error fetching chats:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

export const getChatById = async (req,res)=>{
    try {
        const chat = await Chat.findOne({ _id: req.params.chatId, userId: req.user._id });
        if (!chat) {
            return res.status(404).json({ error: "Chat not found" });
        }
        res.json(chat);
    } catch (error) {
        console.error("Error fetching chat:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

export const createChat = async (req,res)=>{
    try{
        const model = req.body.model || "gpt-3.5-turbo";
        const newChat = new Chat({ model, userId: req.user._id });
        const savedChat = await newChat.save();
        res.status(201).json(savedChat);
    }
     catch (error) {
        console.error("Error creating chat:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}
export const deleteChat = async (req,res)=>{
    try {
        const chat = await Chat.findOne({ _id: req.params.chatId, userId: req.user._id });
        if (!chat) {
            return res.status(404).json({ error: "Chat not found" });
        }
        await Message.deleteMany({ chatId: chat._id });
        await chat.deleteOne();
        res.json({ message: "Chat and associated messages deleted successfully" });
    } catch (error) {
        console.error("Error deleting chat:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

export const getRecentChats = async (req, res) => {
    try {
        const recentChats = await Chat.find({ userId : req.user._id })
            .sort({ updatedAt: -1 })
            .limit(10);
        res.json(recentChats);
    } catch (error) {
        console.error("Error fetching recent chats:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}
