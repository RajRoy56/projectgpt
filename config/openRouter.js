import {openRouter} from "@openrouter/sdk";

if(!process.env.OPENROUTER_API_KEY){
    throw new Error("open Router API key is Missing");
}

const openRouter = new OpenRouter({
    apiKey: process.env.OPENROUTER_API_KEY,
})

export default openRouter;