import { readFile } from "node:fs/promises";

const MODEL = "gemini-embedding-2";
const API_KEY = process.env.GEMINI_API_KEY;
const question = process.argv[2];

if (!API_KEY) {
  throw new Error("GEMINI_API_KEY is missing. Check your .env file.");
}
if (!question) {
  throw new Error('Type a question in quotes, like "Can I hire him?"');
}

const response = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:embedContent`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": API_KEY,
    },
    body: JSON.stringify({
      model: `models/${MODEL}`,
      content: { parts: [{ text: `task: search result | query: ${question}` }] },
      outputDimensionality: 768,
    }),
  }
);

if (!response.ok) {
  throw new Error(`Gemini error ${response.status}: ${await response.text()}`);
}

const { embedding } = await response.json();

function similarity(a, b) {
  let total = 0;
  for (let i = 0; i < a.length; i++) {
    total += a[i] * b[i];
  }
  return total;
}

const index = JSON.parse(await readFile("data/index.json", "utf8"));

const results = index
  .map((card) => ({ ...card, score: similarity(embedding.values, card.embedding) }))
  .sort((a, b) => b.score - a.score)
  .slice(0, 3);

console.log(`Question: ${question}\n`);
for (const card of results) {
  console.log(`${card.score.toFixed(3)}  ${card.id}`);
}