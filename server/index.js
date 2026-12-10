import express from "express";
import { randomUUID } from "node:crypto";

const app = express();
const port = Number(process.env.PORT ?? 3001);
const activeDemoTokens = new Set();
const demoCredentials = {
  username: "demo_user",
  password: "Password123!",
};

app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.post("/api/login", (request, response) => {
  const { username, password } = request.body ?? {};

  if (
    username !== demoCredentials.username ||
    password !== demoCredentials.password
  ) {
    response.status(401).json({ error: "Invalid username or password." });
    return;
  }

  const token = randomUUID();
  activeDemoTokens.add(token);
  response.json({ token });
});

app.post("/api/mock-payment", (request, response) => {
  const token = request.get("authorization")?.replace(/^Bearer /, "");
  if (!token || !activeDemoTokens.has(token)) {
    response.status(401).json({ error: "Please log in before paying." });
    return;
  }

  const body = request.body ?? {};
  if (
    Object.keys(body).some((key) => key !== "amountCents") ||
    body.amountCents !== 2500
  ) {
    response.status(400).json({ error: "Invalid demo payment request." });
    return;
  }

  response.json({
    status: "approved",
    transactionId: `DEMO-${randomUUID()}`,
  });
});

app.listen(port, "127.0.0.1", () => {
  console.log(`Demo API listening at http://127.0.0.1:${port}`);
});
