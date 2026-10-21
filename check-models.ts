import { GoogleGenAI } from "@google/genai";
import "dotenv/config";
async function run() {
  const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});
  const res = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: "hello"
  });
  console.log("2.5:", res.text);
}
run().catch(console.error);
