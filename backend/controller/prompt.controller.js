import OpenAI from "openai";
import { Prompt } from "../model/prompt.model.js";

const apiKey = process.env.OPENAI_API_KEY;
const isGroq = apiKey && apiKey.startsWith("gsk_");

const openai = new OpenAI({
    baseURL: isGroq ? "https://api.groq.com/openai/v1" : "https://api.deepseek.com",
    apiKey: apiKey,
});
export const sendPrompt = async (req, res) => {
    const { content, webSearch, model, file } = req.body;
    const userId = req.userId;

    if (!content || content.trim() === "") {
        return res.status(400).json({ errors: "Prompt content is required" });
    }
    try {
        // save user promt
        const userPrompt = await Prompt.create({
            userId,
            role: "user",
            content: file ? `[Attached File: ${file}] ${content}` : content,
        });

        // Prepare context for AI
        let aiSystemPrompt = "";
        if (webSearch) aiSystemPrompt += "[Web Search Enabled] ";
        if (file) aiSystemPrompt += `[User has attached file: ${file}] `;
        
        const finalPrompt = aiSystemPrompt + content;

        // send to AI
        const completion = await openai.chat.completions.create({
            messages: [{ role: "user", content: finalPrompt }],
            model: isGroq ? "llama-3.1-8b-instant" : (model === "DeepThink (R1)" ? "deepseek-reasoner" : "deepseek-chat"),
        });
        const aiContent = completion.choices[0].message.content;

        // save assistant promt
        const aiMessage = await Prompt.create({
            userId,
            role: "assistant",
            content: aiContent,
        });
        return res.status(200).json({ reply: aiContent });
    } catch (error) {
        console.error("FULL AI ERROR:", error);
        return res
            .status(500)
            .json({ error: error.message || "Something went wrong with the AI response" });
    }
};