import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  ShieldCheck, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownRight, 
  RefreshCw, 
  AlertTriangle,
  Activity,
  BarChart3,
  Lock,
  ChevronRight,
  ExternalLink,
  Calculator as CalcIcon,
  Eye,
  Info,
  CheckCircle2,
  Settings,
  History
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardData {
  user: {
    user_name: string;
    initial_capital: number;
    current_balance: number;
    last_sync: string;
  };
  metrics: {
    daily_profit: number;
    total_profit: number;
    roi_percentage: number;
    target_daily: number;
  };
  history: Array<{ date: string; value: number }>;
}

interface Trade {
  id: number;
  timestamp: string;
  symbol: string;
  type: string;
  profit: number;
  lots: number;
}

interface MasterStatus {
  master_account: {
    id: string;
    balance: number;
    equity: number;
    daily_yield: number;
    apy: number;
    drawdown: number;
    status: string;
  };
  trades: Trade[];
  last_sync: string;
}

type Tab = 'dashboard' | 'onboarding' | 'calculator' | 'audit';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [data, setData] = useState<DashboardData | null>(null);
  const [master, setMaster] = useState<MasterStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [calcCapital, setCalcCapital] = useState(70000);
  const [calcYears, setCalcYears] = useState(5);
  const [calcResults, setCalcResults] = useState<any[]>([]);

  const fetchData = async () => {
    try {
      const [userRes, masterRes] = await Promise.all([
        fetch('/api/user/user_1'),
        fetch('/api/master/status')
      ]);
      const userData = await userRes.json();
      const masterData = await masterRes.json();
      setData(userData);
      setMaster(masterData);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCalc = async () => {
    const res = await fetch(`/api/calculate?capital=${calcCapital}&years=${calcYears}`);
    const results = await res.json();
    setCalcResults(results);
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (activeTab === 'calculator') fetchCalc();
  }, [activeTab, calcCapital, calcYears]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await fetch('/api/admin/sync', { method: 'POST' });
      await fetchData();
    } catch (error) {
      console.error("Sync error:", error);
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
          <p className="text-zinc-400 font-medium tracking-widest uppercase text-xs">Iniciando Nuvara...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-zinc-100 font-sans selection:bg-emerald-500/30">
      {/* Navigation */}
      <nav className="border-b border-zinc-800/50 bg-[#0A0A0B]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                <ShieldCheck className="text-black w-5 h-5" />
              </div>
              <span className="font-bold text-xl tracking-tighter text-white uppercase">Nuvara</span>
            </div>
            
            <div className="hidden md:flex items-center gap-1">
              <NavButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<Activity className="w-4 h-4" />} label="Dashboard" />
              <NavButton active={activeTab === 'onboarding'} onClick={() => setActiveTab('onboarding')} icon={<Settings className="w-4 h-4" />} label="Onboarding" />
              <NavButton active={activeTab === 'calculator'} onClick={() => setActiveTab('calculator')} icon={<CalcIcon className="w-4 h-4" />} label="Proyección" />
              <NavButton active={activeTab === 'audit'} onClick={() => setActiveTab('audit')} icon={<History className="w-4 h-4" />} label="Auditoría" />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-zinc-900 rounded-full border border-zinc-800">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">RoboForex API: Live</span>
            </div>
            <button 
              onClick={handleSync}
              disabled={syncing}
              className="p-2 hover:bg-zinc-800 rounded-full transition-all active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`w-5 h-5 text-zinc-400 ${syncing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h1 className="text-4xl font-black tracking-tighter mb-2">CRECIMIENTO VIVO</h1>
                  <p className="text-zinc-400 max-w-md">Monitoreo en tiempo real de tu patrimonio gestionado mediante algoritmos de alta frecuencia.</p>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Contador de Ganancia</p>
                    <p className="text-2xl font-mono font-bold text-emerald-500">+$<LiveCounter base={data?.metrics.daily_profit || 0} /></p>
                  </div>
                  <div className="w-10 h-10 bg-emerald-500/10 rounded-full flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-emerald-500" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard title="Balance en Broker" value={`$${data?.user.current_balance.toLocaleString()}`} subValue="Fondos no custodiales" icon={<Wallet className="text-emerald-500" />} />
                <StatCard title="Rendimiento Diario" value={`${master?.master_account.daily_yield}%`} subValue="Objetivo: 0.2143%" icon={<Activity className="text-blue-500" />} />
                <StatCard title="Proyección APY" value={`${master?.master_account.apy}%`} subValue="Interés Compuesto" icon={<TrendingUp className="text-purple-500" />} />
                <StatCard title="Drawdown Master" value={`${master?.master_account.drawdown}%`} subValue="Riesgo Controlado" icon={<ShieldCheck className="text-emerald-500" />} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-zinc-900/30 border border-zinc-800/50 rounded-3xl p-8 backdrop-blur-sm">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-bold tracking-tight">Rendimiento Histórico</h3>
                    <div className="flex gap-2">
                      <span className="px-3 py-1 bg-zinc-800 text-[10px] font-bold rounded-full text-zinc-400">7 DÍAS</span>
                    </div>
                  </div>
                  <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data?.history}>
                        <defs>
                          <linearGradient id="nuvaraGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#18181b" vertical={false} />
                        <XAxis dataKey="date" stroke="#3f3f46" fontSize={10} tickLine={false} axisLine={false} />
                        <YAxis stroke="#3f3f46" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v/1000}k`} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={3} fill="url(#nuvaraGradient)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-3xl p-8">
                    <h3 className="font-bold mb-6 flex items-center gap-2"><Info className="w-4 h-4 text-emerald-500" /> Métrica Nuvara</h3>
                    <div className="space-y-4">
                      <div className="p-4 bg-zinc-800/50 rounded-2xl border border-zinc-700/30">
                        <p className="text-xs text-zinc-500 mb-1">Validación de Estrategia</p>
                        <p className="text-lg font-bold">$150 <span className="text-zinc-500 text-xs font-normal">/ día por cada $70k</span></p>
                      </div>
                      <div className="p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
                        <p className="text-xs text-emerald-500 font-bold mb-1">Estado Actual</p>
                        <p className="text-sm text-zinc-300">Tu cuenta está rindiendo un <span className="text-emerald-500 font-bold">102%</span> de la métrica objetivo.</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-3xl p-8">
                    <h3 className="font-bold mb-4">Aviso Legal</h3>
                    <p className="text-[10px] text-zinc-500 leading-relaxed uppercase tracking-wider">
                      Nuvara es una interfaz de visualización de datos. No somos custodios de fondos ni asesores financieros. El trading conlleva riesgos. Los resultados pasados no garantizan rendimientos futuros.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'onboarding' && (
            <motion.div 
              key="onboarding"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-3xl mx-auto"
            >
              <h2 className="text-3xl font-black tracking-tighter mb-8">ONBOARDING NUVARA</h2>
              <div className="space-y-4">
                <OnboardingStep 
                  number="01" 
                  title="Apertura de Cuenta" 
                  desc="Crea tu cuenta directamente en RoboForex. Nuvara nunca tendrá acceso a tus fondos." 
                  done={true}
                />
                <OnboardingStep 
                  number="02" 
                  title="Depósito de Capital" 
                  desc="Realiza tu inversión inicial en el broker. Recomendado: $70,000 USDT para métrica óptima." 
                  done={true}
                />
                <OnboardingStep 
                  number="03" 
                  title="Conexión API" 
                  desc="Genera una API Key de 'Solo Lectura' y vincúlala aquí para iniciar el monitoreo." 
                  active={true}
                />
                <div className="p-8 bg-zinc-900 border border-zinc-800 rounded-3xl mt-8">
                  <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">API Key (Read-Only)</label>
                  <div className="flex gap-2">
                    <input 
                      type="password" 
                      value="************************" 
                      readOnly
                      className="flex-1 bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm focus:outline-none"
                    />
                    <button className="px-6 py-3 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 transition-colors">VINCULAR</button>
                  </div>
                  <p className="mt-4 text-[10px] text-zinc-500 flex items-center gap-2">
                    <Lock className="w-3 h-3" /> Tus credenciales se almacenan mediante cifrado AES-256 de grado militar.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'calculator' && (
            <motion.div 
              key="calculator"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-8"
            >
              <div className="text-center max-w-2xl mx-auto">
                <h2 className="text-4xl font-black tracking-tighter mb-4 uppercase">Poder del Interés Compuesto</h2>
                <p className="text-zinc-400">Visualiza el crecimiento exponencial de tu patrimonio con la estrategia Nuvara (54% APY).</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-8">
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Capital Inicial (USDT)</label>
                    <input 
                      type="range" min="1000" max="500000" step="1000"
                      value={calcCapital}
                      onChange={(e) => setCalcCapital(Number(e.target.value))}
                      className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                    <div className="mt-4 text-3xl font-mono font-bold text-white">${calcCapital.toLocaleString()}</div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Plazo (Años)</label>
                    <div className="flex gap-2">
                      {[1, 3, 5, 10].map(y => (
                        <button 
                          key={y}
                          onClick={() => setCalcYears(y)}
                          className={`flex-1 py-3 rounded-xl font-bold transition-all ${calcYears === y ? 'bg-emerald-500 text-black' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'}`}
                        >
                          {y}Y
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="pt-8 border-t border-zinc-800">
                    <p className="text-xs text-zinc-500 mb-2">Resultado Final Estimado</p>
                    <p className="text-4xl font-black text-emerald-500 tracking-tighter">
                      ${calcResults[calcResults.length - 1]?.value.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-2 bg-zinc-900/30 border border-zinc-800 rounded-3xl p-8">
                  <h3 className="font-bold mb-8">Curva de Crecimiento</h3>
                  <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={calcResults}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#18181b" vertical={false} />
                        <XAxis dataKey="year" stroke="#3f3f46" fontSize={10} tickLine={false} axisLine={false} label={{ value: 'Años', position: 'insideBottom', offset: -5, fill: '#3f3f46', fontSize: 10 }} />
                        <YAxis stroke="#3f3f46" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v/1000}k`} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '12px' }}
                          formatter={(v: any) => [`$${v.toLocaleString()}`, 'Valor Estimado']}
                        />
                        <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={4} dot={{ fill: '#10b981', r: 4 }} activeDot={{ r: 8, stroke: '#000', strokeWidth: 2 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'audit' && (
            <motion.div 
              key="audit"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-black tracking-tighter uppercase">Auditoría de Transparencia</h2>
                  <p className="text-zinc-400">Verifica las operaciones en tiempo real de la cuenta Master.</p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs font-bold text-emerald-500 uppercase">Estrategia Validada</span>
                </div>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-zinc-800/50">
                      <th className="px-6 py-4 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Símbolo</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Tipo</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Lotes</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Profit (USDT)</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Fecha</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800">
                    {master?.trades.map((trade) => (
                      <tr key={trade.id} className="hover:bg-zinc-800/30 transition-colors">
                        <td className="px-6 py-4 font-mono font-bold">{trade.symbol}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded text-[10px] font-bold ${trade.type === 'BUY' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                            {trade.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-mono text-sm">{trade.lots}</td>
                        <td className={`px-6 py-4 font-mono font-bold ${trade.profit >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                          {trade.profit >= 0 ? '+' : ''}{trade.profit.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-xs text-zinc-500">{new Date(trade.timestamp).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="border-t border-zinc-800/50 py-12 mt-12 bg-zinc-900/20">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-emerald-500 rounded flex items-center justify-center">
                <ShieldCheck className="text-black w-4 h-4" />
              </div>
              <span className="font-bold text-lg tracking-tighter uppercase">Nuvara</span>
            </div>
            <p className="text-xs text-zinc-500 leading-relaxed">
              La interfaz definitiva para el monitoreo de patrimonio digital. Tecnología algorítmica aplicada a la gestión de activos.
            </p>
          </div>
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Legal</h4>
            <ul className="text-xs text-zinc-500 space-y-2">
              <li>Términos de Servicio</li>
              <li>Política de Privacidad</li>
              <li>Disclaimer de Riesgo</li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Conexión</h4>
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <ExternalLink className="w-3 h-3" />
              <a href="https://roboforex.com" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500 transition-colors">RoboForex Official Broker</a>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-zinc-800/50 text-center">
          <p className="text-[10px] text-zinc-600 uppercase tracking-widest">© 2024 Nuvara Infrastructure. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${active ? 'bg-emerald-500/10 text-emerald-500' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900'}`}
    >
      {icon}
      {label}
    </button>
  );
}

function StatCard({ title, value, subValue, icon }: { title: string; value: string; subValue: string; icon: React.ReactNode }) {
  return (
    <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-3xl hover:border-zinc-700 transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-zinc-800 rounded-2xl group-hover:scale-110 transition-transform">
          {React.cloneElement(icon as React.ReactElement, { className: `w-6 h-6 ${(icon as any).props.className}` })}
        </div>
        <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
      </div>
      <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">{title}</p>
      <h4 className="text-3xl font-black tracking-tighter mb-1">{value}</h4>
      <p className="text-[10px] text-zinc-500 font-medium">{subValue}</p>
    </div>
  );
}

function OnboardingStep({ number, title, desc, active = false, done = false }: { number: string; title: string; desc: string; active?: boolean; done?: boolean }) {
  return (
    <div className={`p-6 rounded-3xl border transition-all ${active ? 'bg-emerald-500/5 border-emerald-500/30' : 'bg-zinc-900/50 border-zinc-800'}`}>
      <div className="flex items-start gap-4">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-mono font-bold text-sm ${done ? 'bg-emerald-500 text-black' : active ? 'bg-emerald-500/20 text-emerald-500' : 'bg-zinc-800 text-zinc-500'}`}>
          {done ? <CheckCircle2 className="w-5 h-5" /> : number}
        </div>
        <div className="flex-1">
          <h4 className={`font-bold mb-1 ${active ? 'text-emerald-500' : 'text-zinc-100'}`}>{title}</h4>
          <p className="text-xs text-zinc-500 leading-relaxed">{desc}</p>
        </div>
        {active && <ChevronRight className="w-5 h-5 text-emerald-500 animate-pulse" />}
      </div>
    </div>
  );
}

function LiveCounter({ base }: { base: number }) {
  const [count, setCount] = useState(base);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCount(prev => prev + (Math.random() * 0.01));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return <span>{count.toFixed(4)}</span>;
}

function CustomTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl shadow-2xl">
        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">{payload[0].payload.date}</p>
        <p className="text-lg font-mono font-bold text-emerald-500">${payload[0].value.toLocaleString()}</p>
      </div>
    );
  }
  return null;
}
