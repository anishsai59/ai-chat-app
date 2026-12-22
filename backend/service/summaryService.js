import Chat from "../model/chatSchema.js";
import Message from "../model/messageSchema.js";
import User from "../model/userSchema.js";
import { generateAIResponse } from "./openRouterService.js";



const SUMMARY_CHUNK_SIZE = 20;

export const updateSummaryIfNeeded = async (chatId) => {
    const chat = await Chat.findById(chatId);

    if (!chat) return;



    const unsummarizedCount =
        chat.messageCount - chat.summarizedTillMessageNumber;


    if (unsummarizedCount < SUMMARY_CHUNK_SIZE) {
        return;
    }

    // agar message 20 se jyada hai to ehh message ko summarize kar dega
    const messagesToSummarize = await Message.find({
        chatId: chat._id,
    })
        .sort({ createdAt: 1 })  // in ascendin ordre older to new summarize
        .skip(chat.summarizedTillMessageNumber)
        .limit(SUMMARY_CHUNK_SIZE); // skip first 20 -> next 20 messages -> summarize


    if (messagesToSummarize.length === 0) return;



    const summaryMessages = [
        {
            role: "system",
            content: "Summarize the conversation. Keep important context, user goals, decisions, and unresolved doubts. Do not add extra information."
        },

        {
            role: "user",
            content: `Previous summary: ${chat.summary || "No previous summary yet."}`
        },

        ...messagesToSummarize.map((msg) => ({
            role: msg.role,
            content: msg.content
        })),

        {
            role: "user",
            content: "Summarize the above conversation."
        }
    ];


    const { aiReply, usage } = await generateAIResponse({
        model: chat.model,
        messages: summaryMessages,
    });

    chat.summary = aiReply;
    chat.summaryUpdatedAt = new Date();
    chat.summarizedTillMessageNumber += messagesToSummarize.length;




    chat.usage.promptTokens += usage.promptTokens;
    chat.usage.completionTokens += usage.completionTokens;
    chat.usage.totalTokens += usage.totalTokens;


    await chat.save();

    const user = await User.findById(chat.userId);

    if (user) {
        user.usage.tokenUsed += usage.totalTokens;
        user.usage.totalTokenUsed += usage.totalTokens;
        await user.save();
    }

} 