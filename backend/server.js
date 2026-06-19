const express = require("express");

const http = require("http");

const WebSocket = require("ws");

const cors = require("cors");

const app = express();

app.use(cors());

app.use(express.json());

// Create HTTP Server

const server = http.createServer(app);

// Create WebSocket Server

const wss = new WebSocket.Server({
  server,
});

// Function to generate cards

async function generateCard(topic, index) {
  const cards = [
    {
      title: `${topic} Basics`,

      concept: `${topic} is an important concept used in science and technology.`,

      funFact: `Many students learn ${topic} in school.`,
    },

    {
      title: `${topic} Applications`,

      concept: `${topic} has many real-world applications.`,

      funFact: `Researchers are continuously exploring ${topic}.`,
    },

    {
      title: `${topic} Advanced`,

      concept: `${topic} includes deeper concepts and discoveries.`,

      funFact: `${topic} is one of the most searched learning topics.`,
    },
  ];

  return cards[index];
}

// WebSocket Connection

wss.on("connection", (ws) => {
  console.log("Client Connected");

  ws.on("message", async (message) => {
    const data = JSON.parse(message);

    console.log(data);

    const {
      topic,

      mode,

      retry,
    } = data;

    let start = retry ? 2 : 0;

    for (let i = start; i < 3; i++) {
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Failure Mode

      if (mode === "failure" && i === 2 && !retry) {
        ws.send(
          JSON.stringify({
            type: "error",

            cardNo: 3,

            message: "Failed to generate Card 3",
          }),
        );

        return;
      }

      const card = await generateCard(
        topic,

        i,
      );

      ws.send(
        JSON.stringify({
          type: "card",

          cardNo: i + 1,

          data: card,
        }),
      );
    }

    ws.send(
      JSON.stringify({
        type: "complete",

        message: "All cards generated",
      }),
    );
  });

  ws.on("close", () => {
    console.log("Client Disconnected");
  });
});
app.get("/", (req, res) => {
  res.send("Backend is running!");
});
// Start Server

server.listen(
  5000,

  () => {
    console.log("Server running at http://localhost:5000");
  },
);
