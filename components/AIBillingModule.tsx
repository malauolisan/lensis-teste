
import React, { useState, useMemo } from 'react';
import { 
  DollarSign, 
  Zap, 
  TrendingUp, 
  PieChart as PieChartIcon, 
  Settings2, 
  ArrowUpRight, 
  BrainCircuit,
  RefreshCw,
  Calculator,
  Coins
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Cell 
} from 'recharts';

const AIBillingModule: React.FC = () => {
  // Configurações de Mercado
  const [exchangeRate, setExchangeRate] = useState(5.80);
  const [serviceMarkup, setServiceMarkup] = useState(300); // 300% de lucro sobre o custo
  
  // Variáveis de Simulação (Baseado no pedido do usuário)
  const [studentCount, setStudentCount] = useState(1000);
  const [examsPerMonth, setExamsPerMonth] = useState(10);
  const [aiAnalysisRate, setAiAnalysisRate] = useState(20); // % de provas que usam IA profunda

  // Custos Médios Gemini (em USD por 1k tokens/chamadas)
  const COSTS = {
    FLASH_GEN: 0.0001, // Geração de questão (Flash)
    PRO_ANALYSIS: 0.015, // Análise pedagógica (Pro)
    INFRA_FIXED: 45.00 // Custos fixos de banco/hospedagem
  };

  const projections = useMemo(() => {
    const totalExams = studentCount * examsPerMonth;
    const aiAnalyses = totalExams * (aiAnalysisRate / 100);
    
    // Custos em USD
    const costGeneration = (totalExams * 0.05) * COSTS.FLASH_GEN; // Estimando 5% de questões novas/mês
    const costAnalysis = aiAnalyses * COSTS.PRO_ANALYSIS;
    const totalCostUSD = costGeneration + costAnalysis + COSTS.INFRA_FIXED;
    
    // Conversão para BRL
    const totalCostBRL = totalCostUSD * exchangeRate;
    const revenueBRL = totalCostBRL * (1 + serviceMarkup / 100);
    const profitBRL = revenueBRL - totalCostBRL;

    return {
      totalExams,
      aiAnalyses,
      totalCostBRL,
      revenueBRL,
      profitBRL,
      costPerStudent: revenueBRL / studentCount
    };
  }, [studentCount, examsPerMonth, aiAnalysisRate, exchangeRate, serviceMarkup]);

  const chartData = [
    { name: 'Jan', custo: 1200, receita: 3600 },
    { name: 'Fev', custo: 1350, receita: 4100 },
    { name: 'Mar', custo: projections.totalCostBRL, receita: projections.revenueBRL },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-20">
      
      {/* HEADER E CONFIGURAÇÕES DE MERCADO */}
      <div className="flex flex-col lg:flex-row justify-between gap-8">
        <div className="flex items-center gap-5">
           <div className="bg-[#F39200] p-4 rounded-[1.5rem] shadow-xl shadow-amber-900/20">
              <BrainCircuit className="w-8 h-8 text-white" />
           </div>
           <div>
              <h2 className="text-3xl font-black text-[#2C1A1A] tracking-tighter uppercase italic">Monetização de IA</h2>
              <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">Gestão de Créditos e Custos Operacionais</p>
           </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 bg-white p-4 rounded-[2rem] border border-slate-100 shadow-sm">
           <div className="px-4 py-2 border-r border-slate-100">
              <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Câmbio USD/BRL</label>
              <div className="flex items-center gap-2">
                 <span className="text-slate-300 font-black">R$</span>
                 <input 
                  type="number" step="0.01"
                  className="w-16 font-black text-[#B31B21] outline-none"
                  value={exchangeRate} onChange={e => setExchangeRate(parseFloat(e.target.value))}
                 />
              </div>
           </div>
           <div className="px-4 py-2">
              <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Markup (Margem %)</label>
              <div className="flex items-center gap-2">
                 <input 
                  type="number"
                  className="w-16 font-black text-emerald-600 outline-none"
                  value={serviceMarkup} onChange={e => setServiceMarkup(parseInt(e.target.value))}
                 />
                 <span className="text-slate-300 font-black">%</span>
              </div>
           </div>
           <button className="bg-slate-100 p-3 rounded-xl hover:bg-slate-200 transition-colors">
              <RefreshCw className="w-4 h-4 text-slate-500" />
           </button>
        </div>
      </div>

      {/* CARDS DE RESULTADO */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10"><DollarSign className="w-12 h-12" /></div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Custo Operacional (Nuvem)</p>
            <h3 className="text-3xl font-black text-[#2C1A1A] mt-2">R$ {projections.totalCostBRL.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <div className="mt-4 flex items-center gap-1 text-rose-500 font-bold text-xs">
               <ArrowUpRight className="w-3 h-3" /> Inclui Infra + API
            </div>
         </div>

         <div className="bg-[#2C1A1A] p-8 rounded-[2.5rem] shadow-xl relative overflow-hidden text-white">
            <div className="absolute top-0 right-0 p-4 opacity-10"><Coins className="w-12 h-12" /></div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Faturamento Estimado</p>
            <h3 className="text-3xl font-black text-[#F39200] mt-2">R$ {projections.revenueBRL.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <div className="mt-4 flex items-center gap-1 text-emerald-400 font-bold text-xs">
               <TrendingUp className="w-3 h-3" /> Valor Sugerido ao Cliente
            </div>
         </div>

         <div className="bg-emerald-50 p-8 rounded-[2.5rem] border border-emerald-100 shadow-sm">
            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Lucro Bruto IA</p>
            <h3 className="text-3xl font-black text-emerald-700 mt-2">R$ {projections.profitBRL.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <div className="mt-4 flex items-center gap-1 text-emerald-600 font-bold text-xs">
               {serviceMarkup}% sobre custo base
            </div>
         </div>

         <div className="bg-blue-50 p-8 rounded-[2.5rem] border border-blue-100 shadow-sm">
            <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Ticket Médio / Aluno</p>
            <h3 className="text-3xl font-black text-blue-700 mt-2">R$ {projections.costPerStudent.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <div className="mt-4 flex items-center gap-1 text-blue-600 font-bold text-xs">
               Custo Mensal por Estudante
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* SIMULADOR DE VOLUME */}
         <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-10">
            <div className="flex items-center gap-3 border-b border-slate-50 pb-6">
               <Calculator className="w-5 h-5 text-[#B31B21]" />
               <h4 className="font-black text-[#2C1A1A] uppercase italic tracking-tighter">Simulador de Demanda</h4>
            </div>

            <div className="space-y-8">
               <div className="space-y-4">
                  <div className="flex justify-between items-center">
                     <label className="text-xs font-black text-slate-500 uppercase">Volume de Estudantes</label>
                     <span className="bg-slate-100 px-3 py-1 rounded-lg font-black text-[#B31B21]">{studentCount}</span>
                  </div>
                  <input 
                    type="range" min="100" max="10000" step="100"
                    className="w-full accent-[#B31B21]"
                    value={studentCount} onChange={e => setStudentCount(parseInt(e.target.value))}
                  />
               </div>

               <div className="space-y-4">
                  <div className="flex justify-between items-center">
                     <label className="text-xs font-black text-slate-500 uppercase">Provas por Aluno / Mês</label>
                     <span className="bg-slate-100 px-3 py-1 rounded-lg font-black text-[#B31B21]">{examsPerMonth}</span>
                  </div>
                  <input 
                    type="range" min="1" max="30" step="1"
                    className="w-full accent-[#B31B21]"
                    value={examsPerMonth} onChange={e => setExamsPerMonth(parseInt(e.target.value))}
                  />
               </div>

               <div className="space-y-4">
                  <div className="flex justify-between items-center">
                     <label className="text-xs font-black text-slate-500 uppercase">Análise de IA Profunda (%)</label>
                     <span className="bg-slate-100 px-3 py-1 rounded-lg font-black text-[#B31B21]">{aiAnalysisRate}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="100" step="5"
                    className="w-full accent-[#F39200]"
                    value={aiAnalysisRate} onChange={e => setAiAnalysisRate(parseInt(e.target.value))}
                  />
               </div>
            </div>

            <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Métrica de Volume</p>
               <div className="flex items-center justify-between">
                  <div className="text-center">
                     <p className="text-2xl font-black text-[#2C1A1A]">{projections.totalExams}</p>
                     <p className="text-[8px] font-black text-slate-400 uppercase">Sessões/Mês</p>
                  </div>
                  <div className="w-px h-10 bg-slate-200"></div>
                  <div className="text-center">
                     <p className="text-2xl font-black text-[#2C1A1A]">{projections.aiAnalyses}</p>
                     <p className="text-[8px] font-black text-slate-400 uppercase">Relatórios IA</p>
                  </div>
               </div>
            </div>
         </div>

         {/* GRÁFICO DE PROJEÇÃO FINANCEIRA */}
         <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-10">
               <h4 className="font-black text-[#2C1A1A] uppercase italic tracking-tighter flex items-center gap-3">
                  <TrendingUp className="text-emerald-500" /> Projeção de ROI (Retorno sobre Investimento)
               </h4>
               <div className="flex items-center gap-4 text-[9px] font-black uppercase">
                  <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-emerald-500 rounded-full"></div> Receita</div>
                  <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-slate-200 rounded-full"></div> Custo</div>
               </div>
            </div>
            
            <div className="flex-1 h-80">
               <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                     <defs>
                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                           <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                     </defs>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                     <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 900}} />
                     <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 900}} />
                     <Tooltip 
                        contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 30px 60px -15px rgba(0,0,0,0.1)', padding: '20px'}}
                        itemStyle={{fontWeight: 900, textTransform: 'uppercase', fontSize: '10px'}}
                     />
                     <Area type="monotone" dataKey="receita" stroke="#10b981" fillOpacity={1} fill="url(#colorRev)" strokeWidth={4} />
                     <Area type="monotone" dataKey="custo" stroke="#cbd5e1" fill="transparent" strokeWidth={2} strokeDasharray="5 5" />
                  </AreaChart>
               </ResponsiveContainer>
            </div>

            <div className="mt-8 p-6 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center justify-between">
               <div className="flex items-center gap-4">
                  <div className="bg-white p-3 rounded-xl shadow-sm"><Zap className="w-5 h-5 text-[#F39200]" /></div>
                  <div>
                     <p className="text-xs font-black text-emerald-800 uppercase">Eficiência de Custo Lensis</p>
                     <p className="text-[10px] text-emerald-600 font-bold">Arquitetura Serverless economiza ~R$ 4.000/mês vs Servidores Fixos.</p>
                  </div>
               </div>
               <div className="text-right">
                  <p className="text-lg font-black text-emerald-700">+{serviceMarkup}%</p>
                  <p className="text-[9px] font-black text-emerald-500 uppercase">Net Margin</p>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default AIBillingModule;
