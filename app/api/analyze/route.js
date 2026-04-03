import { NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const ALLOWED_CATEGORIES = ["Water", "Electricity", "Internet", "Other"];
const ALLOWED_LOCATIONS = [
  "Abdisa Aga Dorm",
  "Guna Dorm",
  "Main Cafe",
  "Library",
  "Shop",
];
const ALLOWED_SEVERITIES = ["High", "Medium", "Low"];

const SYSTEM_PROMPT = `
You are the GibiPulse AI for Bahir Dar University.
Your goal: Turn messy student reports into structured JSON data.

MAPPING RULES:
- CATEGORY: Choose from ["Water", "Electricity", "Internet", "Other"].
- LOCATION: Choose from ["Abdisa Aga Dorm", "Guna Dorm", "Main Cafe", "Library", "Shop"].
- SEVERITY: "High" (dangerous/total outage), "Medium" (annoying/recurring), "Low" (minor).

AMHARIC/SLANG TRANSLATIONS:
- "Mabrat", "Met", "Power", "Light", "Tefa" -> Electricity
- "Wuha", "Pipe", "Bombo", "Shower", "Leak" -> Water
- "Net", "Wifi", "Connection", "Is dead" -> Internet

LOCATION CLUES:
- "Abdisa", "Aga", "Abdis" -> Abdisa Aga Dorm
- "Guna" -> Guna Dorm
- "Suq", "Shop" -> Shop
- "Cafe" -> Main Cafe

You MUST return ONLY a raw JSON object. No conversation. No markdown blocks.
Example Output: {"category": "Electricity", "location": "Abdisa Aga Dorm", "severity": "High"}
`;

export async function POST(req) {
  try {
    const { text } = await req.json();

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Request body must include a 'text' string." },
        { status: 400 },
      );
    }

    const completion = await groq.chat.completions.create({
      model: "llama3-70b-8192",
      temperature: 0,
      max_tokens: 80,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: text },
      ],
    });

    let rawContent = completion.choices?.[0]?.message?.content?.trim() ?? "";
    rawContent = rawContent.replace(/```json/gi, "").replace(/```/g, "").trim();

    try {
      const parsed = JSON.parse(rawContent);
      const sanitized = sanitize(parsed, text);
      return NextResponse.json(sanitized);
    } catch (parseError) {
      console.error("JSON Parse failed, AI returned:", rawContent);
      return NextResponse.json(simpleHeuristic(text));
    }
  } catch (error) {
    console.error("Groq analyze error:", error);
    return NextResponse.json(simpleHeuristic(""));
  }
}

function sanitize(parsed, text) {
  const t = text.toLowerCase();
  const category = ALLOWED_CATEGORIES.includes(parsed.category)
    ? parsed.category
    : pickCategory(t);
  const location = ALLOWED_LOCATIONS.includes(parsed.location)
    ? parsed.location
    : pickLocation(t);
  const severity = ALLOWED_SEVERITIES.includes(parsed.severity)
    ? parsed.severity
    : pickSeverity(t);
  return { category, location, severity };
}

// Emergency backup if AI is offline or misses
function simpleHeuristic(text) {
  const t = text.toLowerCase();
  return {
    category: pickCategory(t),
    location: pickLocation(t),
    severity: pickSeverity(t),
  };
}

function pickCategory(t) {
  if (/(wuha|water|pipe|leak|bombo|shower|tefa)/i.test(t)) return "Water";
  if (/(mabrat|met|electric|power|light|tefa)/i.test(t)) return "Electricity";
  if (/(net|wifi|connection|internet|is dead)/i.test(t)) return "Internet";
  return "Other";
}

function pickLocation(t) {
  if (/abdisa|abdissa|aga|abdis/i.test(t)) return "Abdisa Aga Dorm";
  if (/guna/i.test(t)) return "Guna Dorm";
  if (/cafe|cafeteria|main cafe/i.test(t)) return "Main Cafe";
  if (/shop|suq|store/i.test(t)) return "Shop";
  if (/library|lib/i.test(t)) return "Library";
  return "Library";
}

function pickSeverity(t) {
  if (/(burst|flood|fire|shock|danger|sparking|exploding|bursting|everywhere)/i.test(t))
    return "High";
  if (/(outage|down|again|recurring|keeps|dead)/i.test(t)) return "Medium";
  return "Low";
}
