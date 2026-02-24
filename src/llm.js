
import OpenAI from "openai";
import dotenv from "dotenv";
import fetch, { Headers, Request, Response } from "node-fetch";
import FormData from "form-data";
import AbortController from "abort-controller";

if (!globalThis.fetch) {
  globalThis.fetch = fetch;
}
if (!globalThis.Headers) {
  globalThis.Headers = Headers;
}
if (!globalThis.Request) {
  globalThis.Request = Request;
}
if (!globalThis.Response) {
  globalThis.Response = Response;
}
if (!globalThis.FormData) {
  globalThis.FormData = FormData;
}
if (!globalThis.AbortController) {
  globalThis.AbortController = AbortController;
}

dotenv.config();
// Fallback to the CLI package's .env if running from another repo
dotenv.config({ path: new URL("../.env", import.meta.url) });

const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
const apiKey = process.env.AZURE_OPENAI_API_KEY;
const deployment = process.env.AZURE_OPENAI_DEPLOYMENT || "gpt-4o-mini";
const apiVersion = process.env.AZURE_OPENAI_API_VERSION || "2024-02-15-preview";

if (!endpoint) {
  throw new Error("AZURE_OPENAI_ENDPOINT is not set.");
}
if (!apiKey) {
  throw new Error("AZURE_OPENAI_API_KEY is not set.");
}
if (!deployment) {
  throw new Error("AZURE_OPENAI_DEPLOYMENT is not set.");
}

const client = new OpenAI({
  apiKey,
  baseURL: `${endpoint.replace(/\/$/, "")}/openai/deployments/${deployment}`,
  defaultQuery: { "api-version": apiVersion },
});

export async function generateCommitMessage(prompt) {
  const response = await client.chat.completions.create({
    model: deployment,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.2,
  });

  return response.choices[0].message.content.trim();
}