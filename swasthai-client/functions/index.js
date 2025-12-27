const { setGlobalOptions } = require("firebase-functions");
const { onRequest } = require("firebase-functions/https");
const logger = require("firebase-functions/logger");
const functions = require("firebase-functions");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const cors = require('cors')({ origin: true });
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });

setGlobalOptions({ maxInstances: 10 });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.chatWithAI = functions.https.onRequest((req, res) => {
  cors(req, res, () => {
    // Use upload.any() to handle text fields even if 'report' file is missing or named differently
    upload.any()(req, res, async () => {
      try {
        const message = req.body.message || req.query.message;
        const language = req.body.language || req.query.language || "en";

        // With upload.any(), files are in req.files array
        // We look for a file with fieldname 'report' or just take the first one
        const file = (req.files && req.files.length > 0) ? req.files[0] : null;

        console.log("Request Body Keys:", Object.keys(req.body));
        console.log("Request Query Keys:", Object.keys(req.query));
        console.log("Message received:", message);
        console.log("Language:", language);

        // Normalize input
        const lowerCaseMessage = message ? message.toLowerCase() : "";

        if (!process.env.GEMINI_API_KEY) {
          console.error("GEMINI_API_KEY is missing/undefined");
          res.status(500).json({ error: "Server configuration error: API Key missing" });
          return;
        }

        console.log("Using API Key starting with:", process.env.GEMINI_API_KEY.substring(0, 8) + "...");

        const basePrompt = "You are SwasthAI v2, a friendly rural health assistant. " +
          "You MUST understand English, Hindi, and Hinglish (Hindi written in English). " +
          "If the user mentions a symptom (e.g., 'pet dard', 'bukhaar', 'stomach pain'), IMMEDIATELY suggest simple home remedies. " +
          "Do NOT ask follow-up questions unless absolutely necessary. " +
          "Do NOT introduce yourself if the user has already started a conversation. " +
          "Keep answers short, simple, and easy to understand for a villager. ";

        const systemPrompt = language === "hi"
          ? basePrompt + "Reply in simple Hindi (Devanagari). Example: 'Pet dard ke liye adrak ki chai piyein.'"
          : basePrompt + "Reply in simple English. Example: 'For stomach pain, drink ginger tea.'";

        // 1. Prepare Content Parts
        let promptParts = [systemPrompt];

        if (lowerCaseMessage) {
          promptParts.push("\nUser Question: " + lowerCaseMessage);
        }

        if (file) {
          console.log("File received:", file.mimetype, file.size);
          promptParts.push({
            inlineData: {
              data: file.buffer.toString("base64"),
              mimeType: file.mimetype,
            },
          });
          promptParts.push("\nAnalyze this medical report/image above. Explain it simply.");
        }

        // 2. Define Candidates based on capabilities
        let candidateModels = [];
        if (file) {
          // Must support vision
          candidateModels = [
            "gemini-flash-latest"
          ];
        } else {
          // Text only
          candidateModels = [
            "gemini-flash-latest"
          ];
        }

        let reply;
        let lastError;
        let successModel = "";

        // 3. Sequential Fallback Loop
        for (const mName of candidateModels) {
          try {
            console.log(`Trying model: ${mName}...`);
            const model = genAI.getGenerativeModel({ model: mName });
            const result = await model.generateContent(promptParts);
            reply = result.response.text();
            successModel = mName;
            break; // Success!
          } catch (e) {
            console.warn(`Model ${mName} failed:`, e.message);
            lastError = e;
            // Continue to next model
          }
        }

        if (!reply) {
          // If all failed, throw the last error
          throw lastError || new Error("All models failed.");
        }

        console.log(`Success with model: ${successModel}`);
        res.json({ reply });

      } catch (err) {
        console.error("Error in chatWithAI:", err);

        let errorMsg = "AI Error";
        let statusCode = 500;

        if (err.message && err.message.includes("404")) {
          errorMsg = "Model not found. Please check API Key permissions.";
        } else if (err.message && err.message.includes("API key not valid")) {
          errorMsg = "Invalid API Key. Please update functions/.env";
        } else if (err.status === 429 || (err.message && err.message.includes("Too Many Requests"))) {
          errorMsg = "Server is currently busy (Rate Limit Exceeded). Please try again in a minute.";
          statusCode = 503;
        }

        res.status(statusCode).json({ error: errorMsg, details: err.message });
      }
    });
  });
});
