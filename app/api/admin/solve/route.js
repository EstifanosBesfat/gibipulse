import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req) {
  try {
    const { report_ids } = await req.json();

    if (!Array.isArray(report_ids) || report_ids.length === 0) {
      return NextResponse.json({ error: 'Invalid or missing report_ids array' }, { status: 400 });
    }

    const { error } = await supabase
      .from('reports')
      .update({ status: 'solved' })
      .in('id', report_ids);

    if (error) {
      console.error('Supabase update error:', error);
      return NextResponse.json({ error: 'Database update failed' }, { status: 500 });
    }

    return NextResponse.json({ success: true, count: report_ids.length });
  } catch (error) {
    console.error('Admin Solve API Error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
