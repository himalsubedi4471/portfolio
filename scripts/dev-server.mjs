import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { POST } from "../api/chat.mjs";

const PORT = 3000;
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
};

const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, `http://localhost:${PORT}`);

  // Questions from the chat box go to your backend
  if (pathname === "/api/chat" && req.method === "POST") {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const answer = await POST(
      new Request(`http://localhost:${PORT}/api/chat`, {
        method: "POST",
        body: Buffer.concat(chunks),
      })
    );
    res.writeHead(answer.status, { "Content-Type": "application/json" });
    res.end(await answer.text());
    return;
  }

  // Everything else is a page, style, script or image
  const file = pathname === "/" ? "/index.html" : pathname;
  const type = TYPES[path.extname(file)];
  try {
    if (!type) throw new Error("File type not allowed");
    const content = await readFile(path.join(process.cwd(), file));
    res.writeHead(200, { "Content-Type": type });
    res.end(content);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Your site is running at http://localhost:${PORT}`);
});