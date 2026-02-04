
import React, { useMemo, useState } from 'react';
import { User, UserRole, ExamAttempt, School, Class } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, RadarChart, PolarGrid, PolarAngleAxis, Radar
} from 'recharts';
import { 
  TrendingUp, Users, BookCheck, AlertCircle, Building2, Eye, Sparkles, Loader2 
} from 'lucide-react';
import { analyzeExamResultsWithAI } from '../services/geminiService';

interface DashboardProps {
  user: User;
  attempts: ExamAttempt[];
  schools: School[];
  classes: Class[];
  users: User[];
}

const Dashboard: React.FC<DashboardProps> = ({ user, attempts, schools, classes, users }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiReport, setAiReport] = useState<string | null>(null);

  const filteredAttempts = useMemo(() => {
    // 1. GESTOR DA REDE: Tudo
    if (user.role === UserRole.SYSTEM_DIRECTOR) return attempts;
    
    // 2. DIRETOR: Toda a sua unidade
    if (user.role === UserRole.DIRECTOR) return attempts.filter(a => a.schoolId === user.schoolId);
    
    // 3. PROFESSOR: Apenas tentativas de alunos nas suas turmas autorizadas
    if (user.role === UserRole.TEACHER) {
      const allowedClasses = user.classIds || [];
      return attempts.filter(a => allowedClasses.includes(a.classId));
    }
    
    // 4. ESTUDANTE: Apenas os seus próprios
    return attempts.filter(a => a.studentId === user.id);
  }, [user, attempts]);

  const stats = useMemo(() => {
    const contextStudents = users.filter(u => {
      if (user.role === UserRole.SYSTEM_DIRECTOR) return u.role === UserRole.STUDENT;
      if (user.role === UserRole.DIRECTOR) return u.role === UserRole.STUDENT && u.schoolId === user.schoolId;
      if (user.role === UserRole.TEACHER) return u.role === UserRole.STUDENT && (user.classIds?.includes(u.classId || ''));
      return u.id === user.id;
    });

    const avgScore = filteredAttempts.length > 0 ? (filteredAttempts.reduce((acc, curr) => acc + curr.scoreTRI, 0) / filteredAttempts.length).toFixed(1) : '0.0';
    
    return [
      { label: user.role === UserRole.SYSTEM_DIRECTOR ? 'Rede Lensis' : 'Minha Unidade', value: user.role === UserRole.SYSTEM_DIRECTOR ? schools.length : '1 Escola', icon: Building2, color: 'text-[#B31B21]', bg: 'bg-red-50' },
      { label: 'Base de Alunos', value: contextStudents.length, icon: Users, color: 'text-[#F39200]', bg: 'bg-amber-50' },
      { label: 'Provas Finalizadas', value: filteredAttempts.length, icon: BookCheck, color: 'text-slate-700', bg: 'bg-slate-100' },
      { label: 'Proficiência Lensis', value: avgScore, icon: TrendingUp, color: 'text-[#B31B21]', bg: 'bg-red-50' },
    ];
  }, [user, filteredAttempts, schools, users]);

  const schoolPerformanceData = useMemo(() => {
    const data = schools.map(s => {
      const schoolAtts = attempts.filter(a => a.schoolId === s.id);
      const avg = schoolAtts.length > 0 ? schoolAtts.reduce((acc, curr) => acc + curr.scoreTRI, 0) / schoolAtts.length : 0;
      return { name: s.name, score: Math.round(avg) };
    });
    
    // Se for Diretor, destaca apenas a sua escola no ranking
    return user.role === UserRole.DIRECTOR ? data.filter(d => d.name === schools.find(s=>s.id===user.schoolId)?.name) : data.sort((a, b) => b.score - a.score);
  }, [schools, attempts, user]);

  const handleAIAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const report = await analyzeExamResultsWithAI(filteredAttempts, user.role);
      setAiReport(report);
    } catch (err) {
      alert('Erro na análise Lensis IA.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-16 print:p-0">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 print:hidden">
        <div className="flex items-center gap-4">
            <div className="bg-[#B31B21] p-4 rounded-[1.5rem] shadow-xl shadow-red-900/20">
                <Eye className="w-8 h-8 text-white" />
            </div>
            <div>
                <h2 className="text-3xl font-black text-[#2C1A1A] tracking-tighter uppercase italic leading-none">Lensis Analytics</h2>
                <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">
                   {user.role === UserRole.SYSTEM_DIRECTOR ? 'Visão Consolidada da Rede' : `Unidade: ${schools.find(s=>s.id===user.schoolId)?.name || 'Múltiplos Vínculos'}`}
                </p>
            </div>
        </div>
        {(user.role !== UserRole.STUDENT) && (
          <div className="flex gap-4">
            <button 
              onClick={handleAIAnalysis}
              className="flex items-center gap-2 px-8 py-4 bg-[#B31B21] hover:bg-[#2C1A1A] text-white font-black rounded-2xl shadow-2xl shadow-red-900/20 transition-all"
            >
              {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5 text-[#F39200]" />}
              Consultoria Pedagógica IA
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all group overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full -mr-16 -mt-16 group-hover:bg-[#B31B21]/5 transition-colors"></div>
            <div className={`${stat.bg} ${stat.color} w-16 h-16 rounded-2xl flex items-center justify-center mb-6 relative z-10`}>
              <stat.icon className="w-8 h-8" />
            </div>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest relative z-10">{stat.label}</p>
            <h3 className="text-4xl font-black text-[#2C1A1A] mt-2 relative z-10">{stat.value}</h3>
          </div>
        ))}
      </div>

      {aiReport && (
        <div className="bg-[#2C1A1A] text-white p-12 rounded-[3rem] shadow-2xl relative overflow-hidden animate-in slide-in-from-top-6 duration-700">
          <div className="absolute bottom-0 right-0 p-12 opacity-5"><Eye className="w-64 h-64" /></div>
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-4">
               <div className="bg-[#B31B21] p-3 rounded-xl"><Sparkles className="w-6 h-6 text-[#F39200]" /></div>
               <h3 className="text-3xl font-black italic tracking-tighter uppercase">Diagnóstico Estratégico</h3>
            </div>
            <button onClick={() => setAiReport(null)} className="text-slate-500 hover:text-white font-bold uppercase text-xs tracking-widest">Fechar Relatório</button>
          </div>
          <div className="prose prose-invert max-w-none prose-p:text-slate-300 prose-p:text-lg prose-p:leading-relaxed prose-strong:text-[#F39200] whitespace-pre-wrap">
            {aiReport}
          </div>
        </div>
      )}

      {user.role !== UserRole.STUDENT && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 bg-white p-12 rounded-[3rem] border border-slate-100 shadow-sm">
            <h3 className="text-2xl font-black text-[#2C1A1A] mb-10 flex items-center gap-3 italic">
               <TrendingUp className="text-[#B31B21]" /> Desempenho por Unidade Escolar
            </h3>
            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={schoolPerformanceData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 900}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 900}} />
                  <Tooltip cursor={{fill: '#fcfcfc'}} contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 30px 60px -15px rgba(179, 27, 33, 0.2)', padding: '20px'}} />
                  <Bar dataKey="score" radius={[15, 15, 0, 0]} barSize={55}>
                    {schoolPerformanceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.name === schools.find(s=>s.id===user.schoolId)?.name ? '#B31B21' : '#F39200'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col items-center">
            <h3 className="text-2xl font-black text-[#2C1A1A] mb-10 text-center italic uppercase tracking-tighter">Habilidades BNCC</h3>
            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={[
                  { skill: 'Cálculo', value: 85 },
                  { skill: 'Leitura', value: 92 },
                  { skill: 'Lógica', value: 78 },
                  { skill: 'Crítica', value: 88 },
                  { skill: 'Interação', value: 65 },
                ]}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="skill" tick={{fill: '#2C1A1A', fontSize: 11, fontWeight: 900}} />
                  <Radar name="Habilidades" dataKey="value" stroke="#B31B21" fill="#B31B21" fillOpacity={0.5} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* PAINEL EXCLUSIVO DO ALUNO */}
      {user.role === UserRole.STUDENT && (
         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
               <h3 className="text-2xl font-black text-[#2C1A1A] mb-6 italic uppercase">Minha Matrícula</h3>
               <div className="space-y-4">
                  <div className="flex justify-between items-center py-4 border-b">
                     <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Matrícula</span>
                     <span className="font-black text-[#B31B21]">{user.registration}</span>
                  </div>
                  <div className="flex justify-between items-center py-4 border-b">
                     <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Série/Ano</span>
                     <span className="font-black text-[#2C1A1A]">{user.gradeLevel}</span>
                  </div>
                  <div className="flex justify-between items-center py-4 border-b">
                     <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Turma</span>
                     <span className="font-black text-[#2C1A1A]">{classes.find(c=>c.id===user.classId)?.name}</span>
                  </div>
                  <div className="flex justify-between items-center py-4">
                     <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Turno</span>
                     <span className="font-black text-[#F39200]">{user.shift}</span>
                  </div>
               </div>
            </div>
            <div className="bg-gradient-to-br from-[#2C1A1A] to-black p-10 rounded-[3rem] text-white">
               <h3 className="text-2xl font-black mb-6 italic uppercase tracking-tighter">Histórico Lensis</h3>
               <div className="space-y-4">
                  {filteredAttempts.length > 0 ? filteredAttempts.map(att => (
                    <div key={att.id} className="p-5 bg-white/5 rounded-2xl border border-white/10 flex justify-between items-center">
                       <div>
                          <p className="font-black text-xs uppercase text-slate-400 mb-1">{att.completedAt.split('T')[0]}</p>
                          <p className="font-bold text-sm">Simulado TRI #{att.id.substr(-4)}</p>
                       </div>
                       <div className="text-right">
                          <p className="text-xl font-black text-[#F39200]">{att.scoreTRI}</p>
                          <p className="text-[10px] font-bold text-slate-500 uppercase">Proficiência</p>
                       </div>
                    </div>
                  )) : (
                    <p className="text-slate-500 font-bold italic">Nenhuma prova realizada ainda.</p>
                  )}
               </div>
            </div>
         </div>
      )}
    </div>
  );
};

export default Dashboard;
