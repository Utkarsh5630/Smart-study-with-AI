
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { GoogleGenerativeAI } =
  require("@google/generative-ai");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // Serve static files

const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY);

if (!hasGeminiKey) {
  console.warn("Missing GEMINI_API_KEY in .env. Using local fallback replies.");
}

const genAI =
  hasGeminiKey
    ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY.trim())
    : null;

function createFallbackReply(message, reason) {
  const cleanedMessage = String(message || "").trim();

  if (!cleanedMessage) {
    return "Please send a valid message.";
  }

  return `SmartStudy helper (${reason}): I cannot reach Gemini right now, but here is a quick study plan for "${cleanedMessage}". 1) Break it into 3 sub-topics. 2) Study each for 25 minutes. 3) Write a 5-point summary. 4) Self-test for 10 minutes.`;
}

function shortErrorMessage(error) {
  const rawMessage = error && error.message ? String(error.message) : "Unknown error";
  return rawMessage.split("\n")[0];
}

app.post("/chat", async (req, res) => {

  try {

    const userMessage = req.body.message;

    if (!userMessage || typeof userMessage !== "string") {
      return res.status(400).json({
        reply: "Please send a valid message."
      });
    }

    if (!hasGeminiKey || !genAI) {
      console.error("Gemini API key is missing or genAI not initialized.");
      return res.json({
        reply: createFallbackReply(userMessage, "no API key")
      });
    }

    // Log a masked version of the key to verify it's loaded
    const maskedKey = process.env.GEMINI_API_KEY.substring(0, 6) + "..." + process.env.GEMINI_API_KEY.slice(-4);
    console.log(`Using Gemini API Key: ${maskedKey}`);

    // Try multiple models in order of preference (Updated for 2026 models)
    const modelNames = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-pro-latest", "gemini-1.5-flash"];
    let lastError = null;
    let responseText = null;
    let successfulModel = null;

    for (const modelName of modelNames) {
      try {
        console.log(`Attempting with model: ${modelName}`);
        const model = genAI.getGenerativeModel({ 
          model: modelName
        });
        const result = await model.generateContent(userMessage);
        responseText = result.response.text();
        
        if (responseText) {
          successfulModel = modelName;
          console.log(`Successfully used model: ${successfulModel}`);
          break;
        }
      } catch (e) {
        lastError = e;
        console.warn(`Model ${modelName} failed: ${shortErrorMessage(e)}`);
      }
    }

    if (responseText) {
      // Permanently remove all asterisks from the AI response
      const cleanResponse = responseText.replace(/\*/g, "");
      return res.json({ 
        reply: cleanResponse
      });
    }

    throw lastError || new Error("All models failed to respond");

  } catch (error) {

    const status = error && error.status ? error.status : 500;
    const message = shortErrorMessage(error);

    console.error(`FINAL GEMINI ERROR [${status}]: ${message}`);

    if (status === 429) {
      return res.json({
        reply: createFallbackReply(req.body.message, "quota exceeded")
      });
    }

    if (status === 403 || status === 401) {
      return res.json({
        reply: createFallbackReply(req.body.message, "API key not authorized. Please get a new key from https://aistudio.google.com/app/apikey")
      });
    }

    res.json({
      reply: createFallbackReply(req.body.message, `connection error (${message})`)
    });

  }

});

const PORT = Number(process.env.PORT) || 5000;

const server = app.listen(PORT, () => {

  console.log(`SmartStudy AI Server Running on http://localhost:${PORT}`);

});

server.on("error", (error) => {
  if (error && error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Stop the other server or set a different PORT in .env.`);
    return;
  }

  console.error("Server failed to start:", error.message || error);
});