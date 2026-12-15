const SYSTEM_PROMPT = `
You are a helpful AI assistant.
Answer the user's question clearly and accurately.
If the user asks for code, provide clean and practical code.
If the user asks for explanation, explain in a simple and structured way.
If you are unsure, say that you are unsure instead of guessing.
`;

export const buildMessagesForAI = ({chat, oldMessages, currentMessage})=>{
    const messages = [
        {
            role:"system",
            content:SYSTEM_PROMPT,
        },
    ];
    // if summar exit add that into the message
    if(chat.summary && chat.summary.trim() !== ""){
        messages.push({
            role:"system",
            content:`previous conversation summary:\n${chat.summary}`,
        });
    }
    // now for the old messages whose summary is not there
    for(const msg of oldMessages) {
        messages.push({
            role:msg.role,
            content:msg.content,
        });
    }
    // lastly push the current message into the message
    messages.push({
        role:"user",
        content:currentMessage,
    });

    return messages;
};