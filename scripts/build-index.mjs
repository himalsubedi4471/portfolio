import { readFile, writeFile } from "node:fs/promises";

const MODEL = "gemini-embedding-2";
const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
  throw new Error("GEMINI_API_KEY is missing. Check your .env file.");
}


const cards = JSON.parse(await readFile("data/knowledge.json", "utf8"));


const response = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:batchEmbedContents`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": API_KEY,
    },
    body: JSON.stringify({
      requests: cards.map((card) => ({
        model: `models/${MODEL}`,
        content: { parts: [{ text: `title: ${card.id} | text: ${card.text}` }] },
        outputDimensionality: 768,
      })),
    }),
  }
);

if (!response.ok) {
  throw new Error(`Gemini error ${response.status}: ${await response.text()}`);
}

const { embeddings } = await response.json();

const index = cards.map((card, i) => ({
  ...card,
  embedding: embeddings[i].values,
}));

await writeFile("data/index.json", JSON.stringify(index));

console.log(`Saved ${index.length} cards, each with ${index[0].embedding.length} numbers.`);