import { POST } from "../api/chat.mjs";

const request = new Request("http://localhost/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ question: process.argv[2] }),
});

const response = await POST(request);
console.log(await response.json());