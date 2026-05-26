import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

import developerPrompt
from "./developerPrompt.js";

import testingPrompt
from "./testingPrompt.js";

import {
  createRecord,
  updateRecord
}
from "./servicenowTools.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const client = new OpenAI({
  apiKey:
    process.env.OPENROUTER_API_KEY,

  baseURL:
    "https://openrouter.ai/api/v1"
});

// ======================================
// ROUTER
// ======================================

function detectAgent(message) {

  const lowerMessage =
    message.toLowerCase();

  const testingKeywords = [
    "test",
    "testing",
    "validate",
    "validation",
    "qa",
    "edge case",
    "regression",
    "review",
    "atf"
  ];

  const isTesting =
    testingKeywords.some(keyword =>
      lowerMessage.includes(keyword)
    );

  return isTesting
    ? "testing"
    : "developer";
}

// ======================================
// CHAT ENDPOINT
// ======================================

app.post("/chat", async (req, res) => {

  try {

    const userMessage =
      req.body.message;

    // ==========================
    // ROUTE TO AGENT
    // ==========================

    const selectedAgent =
      detectAgent(userMessage);

    console.log(
      "Selected Agent:",
      selectedAgent
    );

    const systemPrompt =
      selectedAgent === "testing"
        ? testingPrompt
        : developerPrompt;

    // ==========================
    // AI CALL
    // ==========================

    const completion =
      await client.chat.completions.create({

        model:
          "deepseek/deepseek-chat",

        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: userMessage
          }
        ]
      });

    // ==========================
    // CLEAN AI RESPONSE
    // ==========================

    const rawReply =
      completion.choices[0]
      .message.content;

    const cleanedReply =
      rawReply
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

    console.log(cleanedReply);

    const aiJson =
      JSON.parse(cleanedReply);

    // ==========================
    // REJECTION
    // ==========================

    if (
      aiJson.action === "reject"
    ) {

      return res.json({
        success: false,
        agent: selectedAgent,
        message: aiJson.reason
      });
    }

    // ==========================
    // TESTING AGENT
    // ==========================

    if (
      aiJson.action === "test"
    ) {

      return res.json({
        success: true,
        agent: "testing",
        ai: aiJson
      });
    }

    // ==========================
    // CREATE RECORD
    // ==========================

    if (
      aiJson.action === "create"
    ) {

      const result =
        await createRecord(
  selectedAgent,
  aiJson.table,
  aiJson.fields
);

      return res.json({
        success: true,
        agent: "developer",
        ai: aiJson,
        servicenow: result
      });
    }

    // ==========================
    // UPDATE RECORD
    // ==========================

    if (
      aiJson.action === "update"
    ) {

      const result =
        await updateRecord(
  selectedAgent,
  aiJson.table,
  aiJson.sys_id,
  aiJson.fields
);

      return res.json({
        success: true,
        agent: "developer",
        ai: aiJson,
        servicenow: result
      });
    }

    res.json({
      success: false,
      error: "Unknown action"
    });

  } catch (error) {

    console.log(error);

    res.json({
      success: false,
      error:
        error.response?.data ||
        error.message
    });
  }
});

// ======================================
// START SERVER
// ======================================

app.listen(3000, () => {

  console.log(
    "Multi-Agent AI Server Running on Port 3000"
  );

});