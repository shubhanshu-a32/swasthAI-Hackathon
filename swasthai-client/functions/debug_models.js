require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function listModels() {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-001" });
        // There isn't a direct "listModels" method on the client instance easily accessible in all versions,
        // but we can try to run a simple generateContent on a known model to verify it works,
        // OR we can use the model manager if available in this SDK version.

        // Actually, simply trying to generate content on common models is a good test.
        const modelsToTest = ["gemini-1.5-flash", "gemini-1.5-flash-001", "gemini-pro", "gemini-1.0-pro"];

        console.log("Testing models with Key:", process.env.GEMINI_API_KEY ? "Found" : "Missing");

        for (const modelName of modelsToTest) {
            process.stdout.write(`Testing ${modelName}... `);
            try {
                const m = genAI.getGenerativeModel({ model: modelName });
                await m.generateContent("Hello");
                console.log("✅ AVAILABLE");
            } catch (error) {
                if (error.message.includes("404")) {
                    console.log("❌ 404 NOT FOUND");
                } else {
                    console.log(`❌ ERROR: ${error.message.split('\n')[0]}`);
                }
            }
        }
    } catch (error) {
        console.error("Global Error:", error);
    }
}

listModels();
