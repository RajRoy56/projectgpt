import openRouter from "../config/openRouter.js";

export const genrateAIResponse = async({model,message}) =>{

    const completion = await openRouter.chat.send({
        chatRequest:{
            model,
            message,
        },
    });

    const aiReply = completion.choices[0]?.message?.content;

    if(!aiReply){
        throw new Error("AI response is empty");
    }

    // promt token is the input token 
    // and the completion token is output token

    const promptTokens = completion.usage?.promptTokens || 0;
    const completionTokens = completion.usage?.completionTokens || 0;

    return {
        aiReply,
        usage: {
            promptTokens,
            completionTokens,
            totalTokens: promptTokens + completionTokens,
        }
    }
}