
import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok", mode: "ollama" });
});

app.post("/api/chat", async (req, res) => {
  const { messages, systemPrompt } = req.body;

  if (!Array.isArray(messages)) {
    return res.status(400).json({
      error: "Messages must be an array."
    });
  }

  try {
    const ollamaResponse = await fetch(
      "http://127.0.0.1:11434/api/chat",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "qwen-support",
          stream: false,
          messages: [
            ...(systemPrompt
              ? [{ role: "system", content: systemPrompt }]
              : []),
            ...messages
          ]
        })
      }
    );

    if (!ollamaResponse.ok) {
      const errorText = await ollamaResponse.text();
      throw new Error(errorText);
    }

    const data = await ollamaResponse.json();
    const reply = data.message?.content || "No response from AI.";

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    res.flushHeaders();

    const words = reply.split(" ");

    for (const word of words) {
      if (res.destroyed) return;

      res.write(
        `data: ${JSON.stringify({ content: word + " " })}\n\n`
      );
    }

    if (!res.destroyed) {
      res.write("data: [DONE]\n\n");
      res.end();
    }

  } catch (error) {
    console.error("Ollama Error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        error: "Ollama se connection nahi ho pa raha. Check karo Ollama running hai ya nahi."
      });
    }

    res.write(
      `data: ${JSON.stringify({
        content: "\n\nAI connection error. Please try again."
      })}\n\n`
    );
    res.write("data: [DONE]\n\n");
    res.end();
  }
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Ollama AI server running on http://localhost:${PORT}`);
});
