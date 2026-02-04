
import React, { useState, useMemo } from 'react';
import { User, UserRole, ExamAttempt, Exam, Class } from '../types';
import { BarChart4, ChevronRight, ArrowLeft, TrendingUp, Clock, Check, XIcon, Percent, Bookmark } from 'lucide-react';

interface ResultsModuleProps {
  user: User;
  attempts: ExamAttempt[];
  exams: Exam[];
  users: User[];
  classes: Class[];
}

const ResultsModule: React.FC<ResultsModuleProps> = ({ user, attempts, exams, users, classes }) => {
  const [selectedAttempt, setSelectedAttempt] = useState<ExamAttempt | null>(null);

  const filteredAttempts = useMemo(() => {
    if (user.role === UserRole.SYSTEM_DIRECTOR) return attempts;
    if (user.role === UserRole.DIRECTOR) return attempts.filter(a => a.schoolId === user.schoolId);
    if (user.role === UserRole.TEACHER) {
      const teacherExams = exams.filter(e => e.teacherId === user.id).map(e => e.id);
      return attempts.filter(a => teacherExams.includes(a.examId));
    }
    return attempts.filter(a => a.studentId === user.id);
  }, [user, attempts, exams]);

  const getStudentName = (id: string) => users.find(u => u.id === id)?.name || 'Desconhecido';
  const getExamTitle = (id: string) => exams.find(e => e.id === id)?.title || 'Prova Desconhecida';

  // DETAIL VIEW
  if (selectedAttempt) {
    const exam = exams.find(e => e.id === selectedAttempt.examId);
    if (!exam) return <div>Erro: Prova não encontrada.</div>;

    const student = users.find(u => u.id === selectedAttempt.studentId);
    
    // Análise por Descritor
    const descriptorPerformance = exam.questions.reduce((acc, question, index) => {
      const desc = question.descriptor;
      if (!acc[desc]) {
        acc[desc] = { correct: 0, total: 0, questions: [] };
      }
      acc[desc].total++;
      if (selectedAttempt.responses[index] === question.correctAnswer) {
        acc[desc].correct++;
      }
      acc[desc].questions.push({
         ...question, 
         studentAnswer: selectedAttempt.responses[index] 
      });
      return acc;
    }, {} as Record<string, { correct: number, total: number, questions: any[] }>);

    return (
      <div className="space-y-8 animate-in fade-in duration-500 pb-20">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setSelectedAttempt(null)}
            className="flex items-center gap-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-black rounded-2xl transition-all uppercase text-xs tracking-widest"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar para a Lista
          </button>
          <div className="flex items-center gap-3">
            <div className="bg-[#B31B21] p-2.5 rounded-xl shadow-lg shadow-red-900/10 text-white">
              <BarChart4 className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-black text-[#2C1A1A] italic uppercase tracking-tighter">Relatório Detalhado</h2>
          </div>
        </div>

        {/* CARD DE RESUMO */}
        <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Estudante</p>
                <p className="text-2xl font-black text-[#2C1A1A] mt-1">{student?.name}</p>
                <p className="text-sm font-bold text-[#B31B21] italic mt-1">{exam.title}</p>
            </div>
            <div className="text-center bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Proficiência TRI</p>
                <p className="text-4xl font-black text-[#B31B21] mt-2">{selectedAttempt.scoreTRI}</p>
            </div>
            <div className="text-center bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Acertos</p>
                <p className="text-4xl font-black text-[#2C1A1A] mt-2">{selectedAttempt.correctCount}/{exam.questions.length}</p>
            </div>
        </div>

        {/* ANÁLISE POR DESCRITOR */}
        <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
            <h3 className="text-xl font-black text-[#2C1A1A] italic uppercase tracking-tighter mb-8 flex items-center gap-3"><Bookmark className="text-[#F39200]" /> Desempenho por Habilidade</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* FIX: Cast the result of Object.entries to the correct type to avoid `data` being inferred as `unknown`. */}
                {(Object.entries(descriptorPerformance) as [string, { correct: number; total: number; questions: any[] }][]).map(([code, data]) => {
                    const percentage = (data.correct / data.total) * 100;
                    return (
                        <div key={code} className="bg-slate-50/70 border border-slate-100 rounded-2xl p-6">
                            <div className="flex justify-between items-center mb-4">
                               <span className="text-xs font-black text-[#B31B21] bg-red-50 px-2 py-1 rounded-md border border-red-100">{code}</span>
                               <span className="text-sm font-black text-slate-700">{data.correct}/{data.total} Acertos</span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-3">
                                <div 
                                  className={`h-3 rounded-full ${percentage > 70 ? 'bg-emerald-500' : percentage > 40 ? 'bg-amber-500' : 'bg-rose-500'}`}
                                  style={{ width: `${percentage}%` }}
                                ></div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
        
        {/* REVISÃO DE QUESTÕES */}
        <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-8">
             <h3 className="text-xl font-black text-[#2C1A1A] italic uppercase tracking-tighter">Gabarito Comentado</h3>
             {exam.questions.map((q, i) => {
                 const studentAnswer = selectedAttempt.responses[i];
                 const isCorrect = studentAnswer === q.correctAnswer;
                 return (
                     <div key={q.id} className="p-6 border-b border-slate-100">
                        <div className="flex items-start gap-4">
                           <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm text-white shrink-0 ${isCorrect ? 'bg-emerald-500' : 'bg-rose-500'}`}>{i + 1}</div>
                           <p className="flex-1 font-bold text-slate-700 italic">{q.text}</p>
                        </div>
                        <div className="mt-6 pl-12 space-y-3">
                            {q.options.map((opt, optIdx) => (
                                <div key={optIdx} className={`flex items-center gap-3 p-3 rounded-xl border-2 ${
                                    optIdx === q.correctAnswer ? 'bg-emerald-50/50 border-emerald-200' : 
                                    optIdx === studentAnswer ? 'bg-rose-50/50 border-rose-200' : 'border-transparent'
                                }`}>
                                    <div className="w-6 h-6 rounded-md bg-white border border-slate-200 flex items-center justify-center text-xs font-black text-slate-500">{String.fromCharCode(65 + optIdx)}</div>
                                    <span className={`flex-1 font-medium ${optIdx === q.correctAnswer ? 'text-emerald-800 font-black' : optIdx === studentAnswer ? 'text-rose-800' : 'text-slate-600'}`}>{opt}</span>
                                    {optIdx === q.correctAnswer && <Check className="w-5 h-5 text-emerald-600" />}
                                    {optIdx === studentAnswer && !isCorrect && <XIcon className="w-5 h-5 text-rose-600" />}
                                </div>
                            ))}
                        </div>
                     </div>
                 );
             })}
        </div>
      </div>
    );
  }

  // LIST VIEW
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-black text-[#2C1A1A] tracking-tighter uppercase italic">Histórico de Desempenho</h2>
          <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">
            {filteredAttempts.length} Avaliações Finalizadas
          </p>
        </div>
      </div>

      {filteredAttempts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAttempts.map(attempt => (
            <div key={attempt.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 hover:border-[#B31B21]/30 transition-all group shadow-sm hover:shadow-xl relative overflow-hidden flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-6">
                   <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-3 py-1.5 rounded-xl border border-slate-200 uppercase tracking-widest w-fit">
                        {new Date(attempt.completedAt).toLocaleDateString()}
                      </span>
                   </div>
                   <div className="text-right">
                       <p className="text-3xl font-black text-[#B31B21]">{attempt.scoreTRI}</p>
                       <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Proficiência</p>
                   </div>
                </div>
                <h3 className="text-lg font-black text-[#2C1A1A] italic uppercase leading-tight mb-2">{getExamTitle(attempt.examId)}</h3>
                {user.role !== UserRole.STUDENT && (
                  <p className="text-sm font-bold text-slate-500">{getStudentName(attempt.studentId)}</p>
                )}
              </div>
              <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-3 text-[10px] font-black uppercase text-slate-400">
                   <span>{attempt.correctCount}/{exams.find(e=>e.id===attempt.examId)?.questions.length} Acertos</span>
                </div>
                <button onClick={() => setSelectedAttempt(attempt)} className="flex items-center gap-1 text-xs font-black uppercase text-[#B31B21] tracking-widest group-hover:underline">
                  Ver Detalhes <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center bg-white p-12 rounded-[3rem] border border-slate-100 shadow-sm">
          <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-slate-100">
            <BarChart4 className="w-10 h-10 text-slate-300" />
          </div>
          <h3 className="text-2xl font-black text-[#2C1A1A] italic uppercase tracking-tighter">Nenhum Resultado Encontrado</h3>
          <p className="text-slate-500 mt-2 max-w-lg mx-auto">
            Assim que as avaliações forem concluídas, os relatórios de desempenho aparecerão aqui.
          </p>
        </div>
      )}
    </div>
  );
};

export default ResultsModule;
