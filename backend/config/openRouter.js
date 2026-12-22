import { OpenRouter } from '@openrouter/sdk';

if(!process.env.OPEN_ROUTER_API){
    throw new Error("Open Router API key is Missing")
}

const openRouter = new OpenRouter({
    apiKey: process.env.OPEN_ROUTER_API,
})

export default openRouter;