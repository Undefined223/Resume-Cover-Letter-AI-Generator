import axios from "axios";

export async function askLLM(prompt: string) {
    const res = await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
            model: "meta-llama/llama-3.1-8b-instruct", // free
            messages: [{ role: "user", content: prompt }],
        },
        {
            headers: {
                Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
            },
        }
    );

    return res.data.choices[0].message.content;
}
