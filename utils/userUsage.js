export const resetUsageIfNeeded = async(user)=>{
    const now = new Date();
// we reset the usages after 5 hours 
// check if the user is comming after 5 hour
    if(now > user.usage.resetAt){
        user.usages.token = 0;
        user.usages.resetAt = new Date(Date.now() + 5*60*60*1000);
        await user.save();
    }
};

export const hasTokenLimitReached =(user) =>{
    return user.usage.tokenUsed >= user.usage.tokenLimit;
};

export const addUserTokenUsage = async(user,totalTokens)=>{
    user.usage.tokenUsed +=totalTokens;
    user.usage.totalTokenUsed += totalTokens;

    await user.save();
}