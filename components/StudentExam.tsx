
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Exam, Question, School } from '../types';
import { estimateStudentTheta } from '../services/triService';
import { 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  Clock, 
  Grid, 
  Eye, 
  AlertTriangle,
  Send,
  ArrowLeft
} from 'lucide-react';

interface StudentExamProps {
  exam: Exam;
  schools: School[];
  onFinish: (scoreTRI: number, correctCount: number, responses: number[], timeTakenSeconds: number) => void;
}

const StudentExam: React.FC<StudentExamProps> = ({ exam, schools, onFinish }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>(new Array(exam.questions.length).fill(-1));
  const [isReviewing, setIsReviewing] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(exam.timeLimitMinutes * 60);
  const timerRef = useRef<any>(null);

  const school = useMemo(() => schools.find(s => s.id === exam.schoolId), [schools, exam.schoolId]);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleAnswer = (questionIdx: number, optionIdx: number) => {
    const newAnswers = [...answers];
    newAnswers[questionIdx] = optionIdx;
    setAnswers(newAnswers);
  };

  const handleSubmit = () => {
    const correctMap = answers.map((ans, i) => ans === exam.questions[i].correctAnswer);
    const score = estimateStudentTheta(exam.questions, correctMap);
    const correctCount = correctMap.filter(c => c).length;
    const timeTaken = (exam.timeLimitMinutes * 60) - timeLeft;
    
    setIsSubmitted(true);
    if (timerRef.current) clearInterval(timerRef.current);
    setTimeout(() => onFinish(score, correctCount, answers, timeTaken), 3000);
  };

  const unreadCount = answers.filter(a => a === -1).length;

  if (isSubmitted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center space-y-8 animate-in zoom-in duration-500">
        <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-[2.5rem] flex items-center justify-center animate-bounce shadow-2xl shadow-emerald-900/20">
          <CheckCircle2 className="w-14 h-14" />
        </div>
        <div className="space-y-2">
          <h2 className="text-4xl font-black text-slate-800 tracking-tighter uppercase italic">Cálculo de Proficiência</h2>
          <p className="text-slate-500 font-bold max-w-sm mx-auto">Sincronizando suas respostas com os parâmetros do Banco de Itens TRI...</p>
        </div>
      </div>
    );
  }

  // TELA DE REVISÃO
  if (isReviewing) {
    return (
      <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-500 pb-20">
         <div className="flex items-center justify-between">
            <button 
              onClick={() => setIsReviewing(false)}
              className="flex items-center gap-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-black rounded-2xl transition-all uppercase text-xs tracking-widest"
            >
               <ArrowLeft className="w-4 h-4" /> Voltar à Prova
            </button>
            <div className="flex items-center gap-3">
               <div className="bg-[#B31B21] p-2.5 rounded-xl shadow-lg shadow-red-900/10 text-white">
                  <Eye className="w-5 h-5" />
               </div>
               <h2 className="text-2xl font-black text-[#2C1A1A] italic uppercase tracking-tighter">Revisão Final</h2>
            </div>
         </div>

         <div className="bg-white rounded-[3rem] border border-slate-200 p-10 shadow-sm space-y-10">
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {exam.questions.map((q, i) => (
                <button 
                  key={i}
                  onClick={() => { setIsReviewing(false); setCurrentIdx(i); }}
                  className={`p-6 rounded-[2rem] border-2 transition-all flex flex-col items-center gap-2 ${
                    answers[i] === -1 
                      ? 'border-amber-100 bg-amber-50 text-amber-600' 
                      : 'border-emerald-100 bg-emerald-50 text-emerald-600'
                  } hover:scale-105`}
                >
                   <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Item</span>
                   <span className="text-2xl font-black italic">{i + 1}</span>
                   <span className="text-[10px] font-black uppercase">{answers[i] === -1 ? 'Em Branco' : `Opção ${String.fromCharCode(65 + answers[i])}`}</span>
                </button>
              ))}
            </div>

            {unreadCount > 0 && (
              <div className="bg-amber-50 border border-amber-200 p-6 rounded-2xl flex items-center gap-4 text-amber-800">
                 <AlertTriangle className="w-8 h-8 shrink-0" />
                 <div>
                    <p className="font-black uppercase text-xs tracking-widest">Atenção!</p>
                    <p className="font-bold text-sm">Você ainda possui {unreadCount} questão(ões) sem resposta. Recomenda-se preencher todos os itens.</p>
                 </div>
              </div>
            )}

            <div className="pt-10 border-t border-slate-100 flex flex-col items-center gap-6">
               <p className="text-slate-400 font-bold text-sm text-center max-w-lg">
                  Ao confirmar a entrega, suas respostas serão definitivas e processadas pelo motor TRI Lensis para gerar sua proficiência.
               </p>
               <button 
                onClick={handleSubmit}
                className="px-16 py-6 bg-[#B31B21] hover:bg-[#2C1A1A] text-white font-black rounded-[2.5rem] shadow-2xl shadow-red-900/30 transition-all flex items-center gap-4 text-xl italic uppercase tracking-tighter hover:scale-105"
               >
                  <Send className="w-6 h-6" /> Confirmar Entrega Final
               </button>
            </div>
         </div>
      </div>
    );
  }

  const QuestionCard = ({ q, idx }: { q: Question, idx: number, key?: React.Key }) => (
    <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm space-y-10 animate-in slide-in-from-bottom-6">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[10px] font-black tracking-widest uppercase text-[#B31B21] bg-red-50 px-4 py-1.5 rounded-xl border border-red-100">
            Questão {idx + 1}
          </span>
          <span className="text-[10px] font-black tracking-widest uppercase text-indigo-600 bg-indigo-50 px-4 py-1.5 rounded-xl border border-indigo-100">
            {q.subject}
          </span>
        </div>
        <h2 className="text-2xl font-bold text-slate-800 leading-relaxed italic">
          {q.text}
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {q.options.map((option, optIdx) => (
          <button
            key={optIdx}
            onClick={() => handleAnswer(idx, optIdx)}
            className={`p-6 rounded-[2rem] border-2 text-left transition-all flex items-center gap-5 ${
              answers[idx] === optIdx 
                ? 'border-[#B31B21] bg-red-50/20 shadow-inner scale-[1.02]' 
                : 'border-slate-50 hover:border-slate-200 bg-white'
            }`}
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black transition-all ${
              answers[idx] === optIdx ? 'bg-[#B31B21] text-white shadow-xl shadow-red-900/20 rotate-6' : 'bg-slate-50 text-slate-400'
            }`}>
              {String.fromCharCode(65 + optIdx)}
            </div>
            <span className={`flex-1 font-bold text-lg ${answers[idx] === optIdx ? 'text-[#B31B21]' : 'text-slate-600'}`}>
              {option}
            </span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-32 relative">
      
      {/* HEADER DA PROVA PERSISTENTE */}
      <div className="bg-[#2C1A1A]/95 backdrop-blur-xl p-4 rounded-[2.5rem] border border-white/10 shadow-2xl sticky top-2 z-[40] flex flex-col xl:flex-row items-center justify-between gap-4">
        {/* Left Side: Info */}
        <div className="flex items-center gap-4 w-full xl:w-auto">
          {school?.logoUrl && (
            <div className="h-12 w-12 bg-white/10 rounded-xl p-1 border border-white/10 flex items-center justify-center shrink-0">
              <img src={school.logoUrl} alt={`${school.name} Logo`} className="max-h-full max-w-full object-contain" />
            </div>
          )}
          <div className="flex-1">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{school?.name || 'Lensis'}</p>
            <p className="text-lg font-black italic text-white truncate">{exam.title}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-3 rounded-2xl border border-white/10">
              <Clock className={`w-6 h-6 ${timeLeft < 300 ? 'text-red-500 animate-pulse' : 'text-[#F39200]'}`} />
            </div>
            <div>
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Restante</p>
              <p className={`text-xl font-black italic tabular-nums ${timeLeft < 300 ? 'text-red-500' : 'text-white'}`}>
                {formatTime(timeLeft)}
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Navigation & Actions */}
        <div className="flex items-center gap-4 w-full xl:w-auto bg-black/20 p-2 rounded-2xl border border-white/5">
          {/* GRADE DE NAVEGAÇÃO RÁPIDA */}
          <div className="flex-1 flex flex-wrap items-center justify-center gap-1">
            {exam.questions.map((_, i) => (
              <button 
                key={i}
                onClick={() => setCurrentIdx(i)}
                className={`w-8 h-8 rounded-lg font-black italic text-xs transition-all ${
                  currentIdx === i 
                    ? 'bg-[#B31B21] text-white shadow-lg' 
                    : answers[i] !== -1 
                      ? 'bg-emerald-500/20 text-emerald-500' 
                      : 'bg-white/5 text-slate-500 hover:text-white hover:bg-white/10'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <button 
            onClick={() => setIsReviewing(true)}
            className="px-6 py-3 bg-[#B31B21] text-white font-black rounded-xl shadow-xl hover:bg-white hover:text-[#B31B21] transition-all flex items-center gap-2 uppercase text-[10px] tracking-widest italic"
          >
            <Eye className="w-4 h-4" /> Entregar
          </button>
        </div>
      </div>


      {/* ÁREA DE QUESTÕES */}
      <div className="space-y-10">
        {exam.displayMode === 'SINGLE_PER_PAGE' ? (
          <QuestionCard q={exam.questions[currentIdx]} idx={currentIdx} />
        ) : (
          exam.questions.map((q, i) => (
            <QuestionCard key={q.id} q={q} idx={i} />
          ))
        )}
      </div>

      {/* NAVEGAÇÃO RODAPÉ (SOMENTE MODO SINGLE) */}
      {exam.displayMode === 'SINGLE_PER_PAGE' && (
        <div className="flex items-center justify-between gap-4 bg-white/50 backdrop-blur-md p-6 rounded-3xl border border-white shadow-sm mt-10">
          <button
            onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
            disabled={currentIdx === 0}
            className="flex items-center gap-3 px-8 py-4 text-slate-400 font-black hover:bg-[#2C1A1A] hover:text-white rounded-2xl disabled:opacity-30 transition-all uppercase text-xs tracking-widest"
          >
            <ChevronLeft className="w-5 h-5" /> Anterior
          </button>
          
          <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
             Item <span className="text-[#B31B21] text-lg italic ml-1">{currentIdx + 1}</span> / {exam.questions.length}
          </div>

          <button
            onClick={() => {
              if (currentIdx === exam.questions.length - 1) setIsReviewing(true);
              else setCurrentIdx(prev => Math.min(exam.questions.length - 1, prev + 1));
            }}
            className="flex items-center gap-3 px-10 py-4 bg-[#2C1A1A] text-white font-black rounded-2xl hover:bg-[#B31B21] transition-all shadow-xl uppercase text-xs tracking-widest"
          >
            {currentIdx === exam.questions.length - 1 ? 'Revisar' : 'Próxima'} <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default StudentExam;