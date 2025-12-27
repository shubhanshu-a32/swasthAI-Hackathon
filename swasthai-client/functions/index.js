/**
 * Import function triggers from their respective submodules:
 *
 * const {onCall} = require("firebase-functions/v2/https");
 * const {onDocumentWritten} = require("firebase-functions/v2/firestore");
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

const { setGlobalOptions } = require("firebase-functions");
const { onRequest } = require("firebase-functions/https");
const logger = require("firebase-functions/logger");

// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
setGlobalOptions({ maxInstances: 10 });

// Create and deploy your first functions
// https://firebase.google.com/docs/functions/get-started

// exports.helloWorld = onRequest((request, response) => {
//   logger.info("Hello logs!", {structuredData: true});
//   response.send("Hello from Firebase!");
// });

const functions = require("firebase-functions")
const { GoogleGenerativeAI } = require("@google/generative-ai")

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

const cors = require('cors')({ origin: true });

exports.chatWithAI = functions.https.onRequest((req, res) => {
  cors(req, res, async () => {
    try {
      const { message, language } = req.body

      if (!process.env.GEMINI_API_KEY) {
        console.error("GEMINI_API_KEY is missing/undefined");
        res.status(500).json({ error: "Server configuration error" });
        return;
      }

      // Use the stable model version to avoid 404s
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-001" })

      const langInstruction = language === "hi"
        ? "Respond ONLY in Hindi, simple village-style language."
        : "Respond in simple English."

      const prompt = `
You are SwasthAI, a health assistant for rural India.
${langInstruction}

Rules:
- Simple words
- No medicine names
- Suggest home care
- Warn if doctor visit is needed
- Answer in a helpful and clean format

User symptoms: ${message}
`

      const result = await model.generateContent(prompt)
      const response = result.response.text()

      res.json({ reply: response })
    } catch (err) {
      console.error("Error in chatWithAI:", err);
      res.status(500).json({ error: "AI error", details: err.message })
    }
  });
})
