import Groq from "groq-sdk";
import fs from "fs";

const env = fs.readFileSync(".env.local", "utf8");
const key = env.split("\n").find(line => line.startsWith("GROQ_API_KEY")).split("=")[1].trim();

const groq = new Groq({ apiKey: key });

const SYSTEM_PROMPT = `
You are an intelligent classification AI for the GibiPulse issue reporting system at Bahir Dar University.
Your primary task is to intelligently classify and extract structured information from messy, multilingual student reports (English, Amharic, slang).

Rules for Extraction:
1. CATEGORY: Must be exactly one of: ["Water", "Electricity", "Internet", "Other"].
   - Electricity clues: "mabrat", "power", "light", "tefa" (went off/out), "ibza", "charger".
   - Water clues: "wuha", "pipe", "bombo", "shower", "leak", "tseda".
   - Internet clues: "net", "wifi", "connection", "slow", "network".
2. LOCATION: Must be exactly one of: ["Abdisa Aga Dorm", "Guna Dorm", "Main Cafe", "Library", "Shop"].
   - "abdisa", "aga", "abdis" -> Abdisa Aga Dorm.
   - "guna" -> Guna Dorm.
   - "cafe", "cafeteria", "food" -> Main Cafe.
   - "suq", "shop" -> Shop.
   - "library", "lib" -> Library.
3. SEVERITY: Must be exactly one of: ["High", "Medium", "Low"].
   - "High": Dangerous issues, total complete outages, flooding, fire, severe structural damage.
   - "Medium": Recurring problems, significant inconvenience, partial outages (e.g., wifi very slow, one pipe broken).
   - "Low": Minor inconveniences, easily ignorable issues.

You must output ONLY a valid JSON object. No explanations, no markdown formatting.
Expected JSON format:
{"category": "Value", "location": "Value", "severity": "Value"}
`;

async function main() {
  try {
    const text = "Abdisa aga wuha tefa";
    console.log("Calling Groq...");
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0,
      max_tokens: 150,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: text },
      ],
    });
    console.log("Raw response:", completion.choices?.[0]?.message?.content);
  } catch (error) {
    if (error instanceof Groq.APIError) {
        console.error(error.status);
        console.error(error.name);
        console.error(error.message);
    } else {
        console.error("Error:", error);
    }
  }
}

main();
