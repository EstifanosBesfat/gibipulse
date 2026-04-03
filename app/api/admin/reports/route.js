import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const department = searchParams.get('department') || 'All';

    // 1. Fetch open reports
    let query = supabase.from('reports').select('*').eq('status', 'open');
    if (department !== 'All') {
      query = query.eq('category', department);
    }
    
    const { data: reports, error } = await query.order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase fetch error:', error);
      return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
    }

    if (!reports || reports.length === 0) {
      return NextResponse.json([]);
    }

    // 2. Use AI to cluster duplicates
    const prompt = `
You are an admin deduplication engine. 
Here are the recent open issue reports:
${JSON.stringify(reports.map(r => ({id: r.id, location: r.location, category: r.category, text: r.raw})))}

Group these reports into distinct, unique actionable problems (e.g. if 5 people say the water is out in Dorm A, that is ONE problem).
Output ONLY a JSON object containing a "clusters" key. The value of "clusters" must be an array, where each object has strictly:
- "problem_title" (string, a concise summary of the issue)
- "category" (string)
- "location" (string)
- "count" (number, how many reports in this cluster)
- "report_ids" (array of strings, the specific IDs belonging to this cluster)
`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0,
      max_tokens: 2000,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "You output JSON only." },
        { role: "user", content: prompt },
      ],
    });

    let rawContent = completion.choices?.[0]?.message?.content?.trim() ?? "";
    
    try {
      let clustered = JSON.parse(rawContent);
      if (clustered.clusters) {
         return NextResponse.json(clustered.clusters);
      }
      return NextResponse.json(programmaticCluster(reports));
    } catch(err) {
      console.error("Failed to parse AI output", err);
      return NextResponse.json(programmaticCluster(reports));
    }

  } catch (error) {
    console.error('Admin API Error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

function programmaticCluster(reports) {
  const map = {};
  for (const r of reports) {
    const key = `${r.category}-${r.location}`;
    if (!map[key]) map[key] = {
      problem_title: `${r.category} Issue at ${r.location}`,
      category: r.category,
      location: r.location,
      count: 0,
      report_ids: []
    };
    map[key].count++;
    map[key].report_ids.push(r.id);
  }
  return Object.values(map);
}
