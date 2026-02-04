
import React, { useState } from 'react';
import { User, GradeLevel, LessonPlan } from '../types';
import { Sparkles, X, Loader2, Wand2, ClipboardCheck, CornerDownLeft } from 'lucide-react';
import { generateSyllabusWithAI } from '../services/geminiService';
import { GRADE_LEVELS } from '../constants';

interface AIGenerationModalProps {
  user: User;
  onClose: () => void;
  onGenerate: (data: Partial<LessonPlan>) => void;
}

const AIGenerationModal: React.FC<AIGenerationModalProps> = ({ user, onClose, onGenerate }) => {
  const [generationType, setGenerationType] = useState<'aula' | 'curso'>('aula');
  const [discipline, setDiscipline] = useState(user.disciplines?.[0] || '');
  const [grade, setGrade] = useState<GradeLevel>('1ª Série EM');
  const [topics, setTopics] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<Partial<LessonPlan> | null>(null);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!discipline || !grade || !topics) {
      setError('Por favor, preencha todos os campos para a geração.');
      return;
    }
    setIsLoading(true);
    setError('');
    setResult(null);
    try {
      const details = { discipline, grade, topics, type: generationType };
      const generatedData = await generateSyllabusWithAI(details);
      setResult(generatedData);
    } catch (err) {
      setError('Ocorreu um erro ao comunicar com a IA. Tente novamente.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUsePlan = () => {
    if (result) {
      onGenerate(result);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-[#2C1A1A]/90 backdrop-blur-md z-[120] flex items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-3xl rounded-[3rem] shadow-2xl flex flex-col max-h-[90vh]">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="bg-amber-500 p-3 rounded-2xl shadow-lg shadow-amber-900/10">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-[#2C1A1A] tracking-tighter uppercase italic">Assistente Lensis AI</h3>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-0.5">Criação de Conteúdo Pedagógico</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
            <X className="w-8 h-8" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-10 space-y-8">
          {!result ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-3 bg-slate-100 p-2 rounded-2xl border border-slate-200">
                <button 
                  onClick={() => setGenerationType('aula')}
                  className={`py-3 rounded-xl font-black text-xs uppercase tracking-widest ${generationType === 'aula' ? 'bg-white shadow-md text-[#B31B21]' : 'text-slate-500'}`}
                >
                  Plano de Aula Detalhado
                </button>
                <button 
                  onClick={() => setGenerationType('curso')}
                  className={`py-3 rounded-xl font-black text-xs uppercase tracking-widest ${generationType === 'curso' ? 'bg-white shadow-md text-[#B31B21]' : 'text-slate-500'}`}
                >
                  Ementa Rápida de Curso
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Disciplina</label>
                  <select value={discipline} onChange={e => setDiscipline(e.target.value)} className="w-full p-4 rounded-2xl border border-slate-200 font-bold bg-white">
                    {user.disciplines?.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Série / Ano Alvo</label>
                  <select value={grade} onChange={e => setGrade(e.target.value as GradeLevel)} className="w-full p-4 rounded-2xl border border-slate-200 font-bold bg-white">
                    {GRADE_LEVELS.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tópicos-Chave (separados por vírgula)</label>
                <textarea 
                  value={topics} 
                  onChange={e => setTopics(e.target.value)}
                  className="w-full h-32 p-4 rounded-2xl border border-slate-200 font-medium" 
                  placeholder="Ex: Teorema de Pitágoras, Relações trigonométricas, Aplicações em problemas reais" 
                />
              </div>
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="flex items-center justify-between">
                 <h4 className="text-xl font-black text-emerald-700 italic uppercase">Sugestão Gerada</h4>
                 <button onClick={() => setResult(null)} className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400 hover:text-slate-700">
                    <CornerDownLeft className="w-4 h-4" /> Voltar e Editar
                 </button>
              </div>
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 max-h-80 overflow-y-auto space-y-6">
                <h5 className="font-black text-2xl text-[#2C1A1A] italic">{result.title}</h5>
                <div>
                  <label className="text-[9px] font-black uppercase text-slate-400">Objetivos</label>
                  <p className="text-sm font-medium text-slate-600 whitespace-pre-wrap">{result.objectives}</p>
                </div>
                <div>
                  <label className="text-[9px] font-black uppercase text-slate-400">Conteúdo</label>
                  <p className="text-sm font-medium text-slate-600 whitespace-pre-wrap">{result.content}</p>
                </div>
                 <div>
                  <label className="text-[9px] font-black uppercase text-slate-400">Metodologia</label>
                  <p className="text-sm font-medium text-slate-600 whitespace-pre-wrap">{result.methodology}</p>
                </div>
                 <div>
                  <label className="text-[9px] font-black uppercase text-slate-400">Referências</label>
                  <p className="text-sm font-medium text-slate-600 whitespace-pre-wrap">{result.bibliography}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-8 bg-slate-50/70 border-t border-slate-100 flex justify-end gap-4">
          {result ? (
            <button 
              onClick={handleUsePlan}
              className="px-10 py-4 bg-[#B31B21] text-white font-black rounded-2xl shadow-xl hover:scale-105 transition-all flex items-center gap-3"
            >
              <ClipboardCheck className="w-5 h-5" /> Usar este Plano
            </button>
          ) : (
            <button 
              onClick={handleGenerate}
              disabled={isLoading}
              className="px-12 py-5 bg-[#2C1A1A] text-white font-black rounded-2xl shadow-xl hover:bg-[#B31B21] transition-all flex items-center gap-3 text-lg italic uppercase tracking-widest disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Wand2 className="w-6 h-6" />}
              {isLoading ? 'Criando...' : 'Gerar Plano'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIGenerationModal;
