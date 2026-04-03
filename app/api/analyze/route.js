import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import { supabase } from "@/lib/supabase";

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
      model: "llama-3.3-70b-versatile",
      temperature: 0,
      max_tokens: 150,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: text },
      ],
    });

    let rawContent = completion.choices?.[0]?.message?.content?.trim() ?? "";
    
    // Robust extraction of JSON object from markdown or mixed text
    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      rawContent = jsonMatch[0];
    } else {
      rawContent = rawContent.replace(/```json/gi, "").replace(/```/g, "").trim();
    }

    if (!rawContent) {
      const result = simpleHeuristic(text);
      await insertReport(result, text);
      return NextResponse.json(result, { status: 200 });
    }

    try {
      const parsed = JSON.parse(rawContent);
      const sanitized = sanitize(parsed, text);
      await insertReport(sanitized, text);
      return NextResponse.json(sanitized);
    } catch (parseError) {
      console.error("JSON Parse failed, AI returned:", rawContent);
      const result = simpleHeuristic(text);
      await insertReport(result, text);
      return NextResponse.json(result, { status: 200 });
    }
  } catch (error) {
    console.error("Groq analyze error:", error);
    return NextResponse.json(simpleHeuristic(""), { status: 500 });
  }
}

async function insertReport(data, raw) {
  if (!raw || !raw.trim()) return;
  try {
    const { error } = await supabase.from('reports').insert([
      {
        raw,
        category: data.category,
        location: data.location,
        severity: data.severity,
      }
    ]);
    if (error) {
      console.error("Supabase insert error:", error);
    }
  } catch (err) {
    console.error("Error inserting to supabase:", err);
  }
}

function sanitize(parsed, text) {
  const t = (text || "").toLowerCase();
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

function simpleHeuristic(text) {
  const t = (text || "").toLowerCase();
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
