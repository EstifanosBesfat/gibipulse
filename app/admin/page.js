"use client";

import { useState, useEffect } from "react";
import { Lock, Droplets, Zap, Wifi, Layers, CheckCircle } from "lucide-react";

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === "1234") {
      setAuthenticated(true);
      setError("");
    } else {
      setError("Incorrect PIN. Please try again.");
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 font-sans text-white">
        <form onSubmit={handleLogin} className="bg-slate-900 border border-slate-800 p-8 rounded-3xl w-full max-w-sm text-center shadow-2xl">
          <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-blue-500">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black italic mb-2">Admin Access</h1>
          <p className="text-slate-400 text-sm mb-6">Enter PIN to access the dashboard</p>
          
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-center tracking-[0.5em] focus:ring-2 focus:ring-blue-500 outline-none mb-4"
            placeholder="••••"
            autoFocus
          />
          {error && <p className="text-red-400 text-xs font-bold mb-4">{error}</p>}
          
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 py-3 rounded-xl font-bold transition-all">
            Enter Dashboard
          </button>
        </form>
      </div>
    );
  }

  return <AdminDashboard />;
}

function AdminDashboard() {
  const [department, setDepartment] = useState("All");
  const [clusters, setClusters] = useState([]);
  const [loading, setLoading] = useState(true);

  const departments = [
    { name: "All", icon: Layers },
    { name: "Water", icon: Droplets },
    { name: "Electricity", icon: Zap },
    { name: "Internet", icon: Wifi },
  ];

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/reports?department=${department}`);
      if (res.ok) {
        const data = await res.json();
        setClusters(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [department]);

  const markAsSolved = async (clusterIndex, reportIds) => {
    // Optimistic UI update
    const newClusters = [...clusters];
    newClusters.splice(clusterIndex, 1);
    setClusters(newClusters);

    try {
      await fetch('/api/admin/solve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report_ids: reportIds })
      });
    } catch(err) {
      console.error(err);
      alert("Failed to update database.");
      // Rollback not implemented for brevity
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col">
      <header className="bg-slate-900 border-b border-slate-800 px-8 py-5 flex justify-between items-center sticky top-0 z-10">
        <div>
          <h1 className="text-2xl font-black italic text-blue-500 leading-none">GIBI<span className="text-white">ADMIN</span></h1>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Intelligence Center</p>
        </div>
        <div className="flex gap-2">
          {departments.map(d => {
            const Icon = d.icon;
            const active = department === d.name;
            return (
              <button
                key={d.name}
                onClick={() => setDepartment(d.name)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  active 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                    : 'bg-slate-800/50 hover:bg-slate-800 text-slate-400'
                }`}
              >
                <Icon className="w-4 h-4" />
                {d.name}
              </button>
            )
          })}
        </div>
      </header>

      <main className="flex-1 p-8 overflow-y-auto w-full max-w-6xl mx-auto">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-black italic">{department} Overview</h2>
            <p className="text-slate-400 mt-2">AI automatically groups identical issues into unique clusters.</p>
          </div>
          <button onClick={fetchReports} className="text-xs bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded uppercase font-bold tracking-wider">
            Refresh Data
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20 text-slate-500 animate-pulse">
            <Layers className="w-8 h-8 mr-3" />
            <span className="font-bold tracking-widest">AI CLUSTERING...</span>
          </div>
        ) : clusters.length === 0 ? (
          <div className="text-center py-20 border border-slate-800 border-dashed rounded-3xl bg-slate-900/20">
            <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-1">All Clear</h3>
            <p className="text-slate-400">No open issues found for {department}.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clusters.map((c, i) => (
              <div key={i} className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden flex flex-col group hover:border-slate-700 transition-colors">
                <div className="p-6 flex-1">
                  <div className="flex justify-between items-start mb-4">
                    <span className={`text-[10px] uppercase font-black px-3 py-1 rounded bg-slate-950 border ${c.category === 'Water' ? 'text-blue-400 border-blue-400/30' : c.category === 'Electricity' ? 'text-yellow-400 border-yellow-400/30' : 'text-purple-400 border-purple-400/30'}`}>
                      {c.category}
                    </span>
                    <div className="bg-red-500/10 text-red-500 px-2 py-0.5 rounded text-xs font-black ring-1 ring-red-500/50">
                      {c.count} REPORTS
                    </div>
                  </div>
                  <h3 className="text-lg font-bold leading-tight mb-2">{c.problem_title}</h3>
                  <div className="flex items-center text-slate-400 text-sm mt-4 font-semibold italic">
                    <Droplets className="w-4 h-4 mr-1 text-slate-500" />
                    {c.location}
                  </div>
                </div>
                <div className="p-4 bg-slate-950/50 border-t border-slate-800">
                  <button 
                    onClick={() => markAsSolved(i, c.report_ids)}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-800 font-bold text-sm hover:bg-emerald-600 hover:text-white transition-all text-slate-300 group-hover:shadow-[0_0_20px_rgba(5,150,105,0.2)]"
                  >
                    <CheckCircle className="w-4 h-4" />
                    MARK AS SOLVED
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
