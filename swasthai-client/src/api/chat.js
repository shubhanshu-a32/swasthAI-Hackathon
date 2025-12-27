import axios from "axios"

export const sendMessage = async (message, language = "en", file = null) => {
  if (file) {
    const formData = new FormData();
    formData.append("message", message);
    formData.append("language", language);
    formData.append("report", file);

    const res = await axios.post(
      import.meta.env.VITE_API_URL || "http://127.0.0.1:5001/swasthai-7a856/us-central1/chatWithAI",
      formData
      // axios automatically sets Content-Type: multipart/form-data for FormData
    )
    return res.data.reply
  } else {
    // Send as JSON for reliability
    const res = await axios.post(
      import.meta.env.VITE_API_URL || "http://127.0.0.1:5001/swasthai-7a856/us-central1/chatWithAI",
      {
        message,
        language,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    )
    return res.data.reply
  }
}
