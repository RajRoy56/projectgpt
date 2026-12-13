

export const addChatTokenUsage = async( chat , usage) =>{
    chat.usage.promptToken += usage.promptToken;
    chat.usage.completionToken += usage.completionToken;
    chat.usage.totaltoken += usage.totalToken;

    await chat.save();
}