"use client";
import { useState, useEffect } from 'react';
import { Zap, Droplets, Wifi, Send, Activity, MapPin } from 'lucide-react';

export default function Home() {
  const [reports, setReports] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchReports() {
      try {
        const res = await fetch('/api/reports');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) setReports(data);
        }
      } catch (err) {
        console.error("Failed to fetch initial reports:", err);
      }
    }
    fetchReports();
  }, []);

  const stats = {
    Water: reports.filter(r => r.category === 'Water').length,
    Electricity: reports.filter(r => r.category === 'Electricity').length,
    Internet: reports.filter(r => r.category === 'Internet').length,
  };

  const submitPulse = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: input }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || 'Request failed');
      }

      const data = await res.json();
      setReports([{ ...data, raw: input, id: crypto.randomUUID?.() || Date.now() }, ...reports]);
      setInput("");
    } catch (err) {
      console.error('Submit error', err);
      alert('Failed to classify. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8 font-sans">
      <header className="flex justify-between items-center mb-12 border-b border-slate-800 pb-6">
        <h1 className="text-4xl font-black italic text-blue-500">GIBI<span className="text-white">PULSE</span></h1>
        <span className="bg-emerald-500/10 text-emerald-400 px-4 py-1 rounded-full text-xs font-bold animate-pulse ring-1 ring-emerald-500/50">● BDU LIVE NODE</span>
      </header>

      <div className="grid lg:grid-cols-12 gap-10">
        {/* INPUT SECTION */}
        <div className="lg:col-span-4 bg-slate-900/50 p-6 rounded-3xl border border-slate-800">
          <h2 className="text-xl font-bold mb-4 italic">Drop Your Pulse</h2>
          <textarea 
            className="w-full h-40 bg-slate-950 border border-slate-800 rounded-2xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            placeholder="e.g. Abdisa aga wuha tefa..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button 
            onClick={submitPulse}
            className="w-full mt-4 bg-blue-600 hover:bg-blue-500 py-4 rounded-2xl font-black transition-all shadow-lg shadow-blue-900/20"
            disabled={loading}
          >
            {loading ? "AI ANALYZING..." : "SEND PULSE →"}
          </button>
        </div>

        {/* DASHBOARD SECTION */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-3 gap-4 text-center">
            <StatCard label="Water" count={stats.Water} icon={Droplets} />
            <StatCard label="Electricity" count={stats.Electricity} icon={Zap} />
            <StatCard label="Internet" count={stats.Internet} icon={Wifi} />
          </div>

          <div className="bg-slate-900/50 rounded-3xl border border-slate-800 overflow-hidden">
            <div className="p-4 bg-slate-800/50 border-b border-slate-800 font-bold text-xs uppercase tracking-widest text-slate-400">Live Feed</div>
            <div className="max-h-[400px] overflow-y-auto divide-y divide-slate-800">
              {reports.map(r => (
                <div key={r.id} className="p-5 flex justify-between items-center hover:bg-slate-800/30">
                  <div>
                    <div className="flex gap-2 items-center mb-1">
                       <MapPin className="w-3 h-3 text-blue-400" />
                       <span className="font-bold text-sm uppercase italic">{r.location}</span>
                    </div>
                    <p className="text-slate-400 text-sm italic">"{r.raw}"</p>
                  </div>
                  <span className={`text-[10px] font-black px-3 py-1 rounded bg-slate-950 border ${r.severity === 'High' ? 'text-red-500 border-red-500/30' : 'text-blue-400 border-blue-400/30'}`}>{r.category}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, count, icon: Icon }) {
  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl">
      <Icon className="mx-auto mb-2 text-blue-400 w-5 h-5" />
      <p className="text-3xl font-black">{count}</p>
      <p className="text-[10px] font-bold text-slate-500 uppercase">{label}</p>
    </div>
  );
}
