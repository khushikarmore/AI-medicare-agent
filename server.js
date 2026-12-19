const express = require("express");
const fetch = require("node-fetch");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// 🔐 तुमचा API key इथे टाका (secret ठेवा)
const API_KEY = "AIzaSyCnQtK0Oz1YR71rvvCo2Y5Dp0R091SFa-4";

app.post("/chat", async (req, res) => {
  try {
    console.log("BODY:", req.body);

    // ✅ frontend match
    const userMessage = req.body.message;

    console.log("USER:", userMessage);

    // ❗ empty input check
    if (!userMessage) {
      return res.json({
        reply: "⚠️ Please enter your symptoms"
      });
    }

    console.log("GEMINI RUNNING...");

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are a helpful healthcare assistant.

User symptoms:
${userMessage}

Give response in this format:

🩺 Possible Causes:
- 2-3 reasons

💊 Medicines:
- common medicines

⚠️ Precautions:
- home care tips

👨‍⚕️ When to See a Doctor:
- warning signs

Do not give exact diagnosis.`
                }
              ]
            }
          ]
        })
      }
    );

    const data = await response.json();

    console.log("AI RAW:", JSON.stringify(data, null, 2));

    // ✅ safe parsing
    let reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "⚠️ No response from AI";

    res.json({ reply });

  } catch (err) {
    console.error("ERROR:", err);
    res.json({ reply: "⚠️ Server error" });
  }
});

// 🚀 start server
app.listen(3000, () => {
  console.log("🚀 Server running on http://localhost:3000");
});