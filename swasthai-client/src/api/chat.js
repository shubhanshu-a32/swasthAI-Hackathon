import axios from "axios"

export const sendMessage = async (message, language) => {
    const res = await axios.post(
        "http://127.0.0.1:5001/swasthai-7a856/us-central1/chatWithAI",
        { message, language }
    )
    return res.data.reply
}