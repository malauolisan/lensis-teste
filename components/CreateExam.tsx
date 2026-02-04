
import React, { useState, useMemo } from 'react';
import { MOCK_CLASSES, MOCK_QUESTIONS, GRADE_LEVELS } from '../constants';
import { User, Class, Exam, Question, ExamDisplayMode, QuestionDifficulty, GradeLevel, Descriptor } from '../types';
import { Hash, Users, CheckCircle, Send, Copy, Clock, Layout as LayoutIcon, List, Search, SlidersHorizontal, Bookmark, User as UserIcon } from 'lucide-react';

interface CreateExamProps {
  user: User;
  onCreated: (exam: Exam) => void;
}

const CreateExam: React.FC<CreateExamProps> = ({ user, onCreated }) => {
  const [title, setTitle] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);
  const [generatedCode, setGeneratedCode] = useState('');
  
  const [timeHours, setTimeHours] = useState(1);
  const [timeMinutes, setTimeMinutes] = useState(30);
  const [displayMode, setDisplayMode] = useState<ExamDisplayMode>('SINGLE_PER_PAGE');
  
  // Estados dos Filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDescriptor, setFilterDescriptor] = useState('ALL');
  const [filterDifficulty, setFilterDifficulty] = useState<QuestionDifficulty | 'ALL'>('ALL');
  const [filterAuthor, setFilterAuthor] = useState<'ALL' | 'MINE'>('ALL');

  const teacherClasses = MOCK_CLASSES.filter(c => c.teacherIds.includes(user.id));

  // Opções para os filtros
  const uniqueDescriptors = useMemo(() => 
    [...new Set(MOCK_QUESTIONS.map(q => q.descriptor))]
  , [MOCK_QUESTIONS]);

  const filteredBank = useMemo(() => {
    return MOCK_QUESTIONS.filter(q => {
      const matchesSearch = searchTerm === '' || q.text.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDescriptor = filterDescriptor === 'ALL' || q.descriptor === filterDescriptor;
      const matchesDifficulty = filterDifficulty === 'ALL' || q.difficulty === filterDifficulty;
      const matchesAuthor = filterAuthor === 'ALL' || (filterAuthor === 'MINE' && q.author === user.name);
      return matchesSearch && matchesDescriptor && matchesDifficulty && matchesAuthor;
    });
  }, [searchTerm, filterDescriptor, filterDifficulty, filterAuthor, user.name]);

  const generateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setGeneratedCode(code);
  };

  const handleCreate = () => {
    if (!title || !selectedClassId || selectedQuestions.length === 0 || !generatedCode) {
      alert('Por favor, preencha todos os campos e gere o código.');
      return;
    }

    const totalMinutes = (timeHours * 60) + timeMinutes;

    const newExam: Exam = {
      id: `exam-${Date.now()}`,
      title,
      teacherId: user.id,
      schoolId: user.schoolId || user.schoolIds?.[0] || '',
      createdAt: new Date().toISOString(),
      code: generatedCode,
      targetClassId: selectedClassId,
      questions: MOCK_QUESTIONS.filter(q => selectedQuestions.includes(q.id)),
      timeLimitMinutes: totalMinutes,
      displayMode: displayMode
    };

    onCreated(newExam);
  };

  const toggleQuestionSelection = (qId: string) => {
    setSelectedQuestions(prev => 
      prev.includes(qId) ? prev.filter(id => id !== qId) : [...prev, qId]
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 pb-10">
      <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm space-y-10">
        <div className="flex items-center gap-4">
          <div className="bg-[#B31B21] p-3 rounded-2xl shadow-lg shadow-red-900/10 text-white">
            <Send className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-[#2C1A1A] tracking-tighter uppercase italic">Configurar Avaliação</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Título da Prova</label>
            <input 
              type="text" 
              className="w-full p-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-[#B31B21] outline-none font-bold"
              placeholder="Ex: Simulado Mensal - Agosto"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Turma Alvo</label>
            <select 
              className="w-full p-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-[#B31B21] outline-none bg-white font-bold"
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
            >
              <option value="">Selecione uma turma...</option>
              {teacherClasses.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-slate-50 p-8 rounded-[2rem] border border-slate-100">
          <div className="space-y-4">
             <label className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#B31B21]" /> Duração da Prova
             </label>
             <div className="flex items-center gap-4">
                <div className="flex-1">
                   <input 
                    type="number" min="0" max="24"
                    className="w-full p-3 rounded-xl border border-slate-200 text-center font-black text-lg"
                    value={timeHours} onChange={e => setTimeHours(parseInt(e.target.value))}
                   />
                   <p className="text-[10px] text-center font-bold text-slate-400 uppercase mt-1">Horas</p>
                </div>
                <span className="font-black text-slate-300">:</span>
                <div className="flex-1">
                   <input 
                    type="number" min="0" max="59"
                    className="w-full p-3 rounded-xl border border-slate-200 text-center font-black text-lg"
                    value={timeMinutes} onChange={e => setTimeMinutes(parseInt(e.target.value))}
                   />
                   <p className="text-[10px] text-center font-bold text-slate-400 uppercase mt-1">Minutos</p>
                </div>
             </div>
          </div>
          <div className="space-y-4">
             <label className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <LayoutIcon className="w-4 h-4 text-[#F39200]" /> Visualização
             </label>
             <div className="grid grid-cols-2 gap-3">
                <button 
                  type="button"
                  onClick={() => setDisplayMode('SINGLE_PER_PAGE')}
                  className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1 transition-all ${displayMode === 'SINGLE_PER_PAGE' ? 'border-[#B31B21] bg-white text-[#B31B21] shadow-lg shadow-red-900/5' : 'border-slate-200 text-slate-400 bg-white hover:border-slate-300'}`}
                ><Hash className="w-5 h-5" /><span className="text-[10px] font-black uppercase tracking-tight">1 por Página</span></button>
                <button 
                  type="button"
                  onClick={() => setDisplayMode('ALL_IN_PAGE')}
                  className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1 transition-all ${displayMode === 'ALL_IN_PAGE' ? 'border-[#B31B21] bg-white text-[#B31B21] shadow-lg shadow-red-900/5' : 'border-slate-200 text-slate-400 bg-white hover:border-slate-300'}`}
                ><List className="w-5 h-5" /><span className="text-[10px] font-black uppercase tracking-tight">Lista Única</span></button>
             </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm space-y-6">
          <h3 className="text-xl font-black text-slate-500 uppercase tracking-widest">Banco de Itens Lensis</h3>
          
          {/* Painel de Filtros */}
          <div className="bg-slate-50 border border-slate-100 p-6 rounded-[2rem] space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="lg:col-span-2">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <input type="text" placeholder="Buscar no enunciado..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 font-bold text-sm" />
                </div>
              </div>
              <div>
                <select value={filterDescriptor} onChange={e => setFilterDescriptor(e.target.value)} className="w-full py-3 px-4 rounded-xl border border-slate-200 font-bold text-sm bg-white">
                  <option value="ALL">Todos Descritores</option>
                  {uniqueDescriptors.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <select value={filterDifficulty} onChange={e => setFilterDifficulty(e.target.value as any)} className="w-full py-3 px-4 rounded-xl border border-slate-200 font-bold text-sm bg-white">
                  <option value="ALL">Todos os Níveis</option>
                  <option value="Fácil">Fácil</option>
                  <option value="Médio">Médio</option>
                  <option value="Difícil">Difícil</option>
                </select>
              </div>
            </div>
             <div className="flex items-center justify-between pt-4 border-t border-slate-200/60">
                <div className="flex items-center gap-2">
                  <button onClick={() => setFilterAuthor('ALL')} className={`px-4 py-2 rounded-xl text-xs font-black uppercase ${filterAuthor === 'ALL' ? 'bg-[#2C1A1A] text-white' : 'bg-white text-slate-500'}`}>Banco Lensis</button>
                  <button onClick={() => setFilterAuthor('MINE')} className={`px-4 py-2 rounded-xl text-xs font-black uppercase ${filterAuthor === 'MINE' ? 'bg-[#2C1A1A] text-white' : 'bg-white text-slate-500'}`}>Meus Itens</button>
                </div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{filteredBank.length} Itens Encontrados</p>
             </div>
          </div>
          
          <div className="max-h-[500px] overflow-y-auto space-y-3 p-2 -m-2">
            {filteredBank.map(q => (
              <label 
                key={q.id} 
                className={`flex items-start gap-4 p-5 rounded-2xl border-2 transition-all cursor-pointer ${
                  selectedQuestions.includes(q.id) ? 'border-[#B31B21] bg-red-50/50' : 'border-slate-100 hover:border-slate-200 bg-white'
                }`}
              >
                <input type="checkbox" className="mt-1 w-6 h-6 rounded-lg text-[#B31B21] border-slate-300 focus:ring-[#B31B21]"
                  checked={selectedQuestions.includes(q.id)}
                  onChange={() => toggleQuestionSelection(q.id)}
                />
                <div className="flex-1">
                  <p className="text-slate-700 font-bold leading-relaxed">{q.text}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <span className="text-[10px] font-black bg-white border border-slate-200 px-3 py-1 rounded-lg uppercase text-slate-400 tracking-widest">{q.code}</span>
                    <span className="text-[10px] font-black bg-indigo-50 text-indigo-600 px-3 py-1 rounded-lg uppercase tracking-widest border border-indigo-100 flex items-center gap-1"><Bookmark className="w-3 h-3"/> {q.descriptor}</span>
                    <span className="text-[10px] font-black bg-amber-50 text-amber-600 px-3 py-1 rounded-lg uppercase tracking-widest border border-amber-100">{q.difficulty}</span>
                    <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-3 py-1 rounded-lg uppercase tracking-widest border border-slate-200 flex items-center gap-1"><UserIcon className="w-3 h-3"/> {q.author}</span>
                  </div>
                </div>
              </label>
            ))}
            {filteredBank.length === 0 && (
                <div className="text-center py-10">
                    <p className="text-slate-400 font-bold">Nenhuma questão encontrada para os filtros selecionados.</p>
                </div>
            )}
          </div>
      </div>
      
      <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Código da Avaliação</p>
          <div className="flex items-center gap-3">
            <div className="bg-[#2C1A1A] px-8 py-4 rounded-2xl font-mono text-2xl font-black text-white tracking-[0.3em] shadow-xl">{generatedCode || '------'}</div>
            <button onClick={generateCode} className="p-4 text-[#B31B21] hover:bg-red-50 rounded-2xl transition-all border border-red-100" title="Gerar novo código"><Copy className="w-6 h-6" /></button>
          </div>
        </div>
        <div className="flex flex-col items-end">
            <p className="text-xl font-black text-slate-400 mb-2"><span className="text-[#B31B21] text-3xl">{selectedQuestions.length}</span> Itens Selecionados</p>
            <button 
              onClick={handleCreate}
              className="px-12 py-5 bg-[#B31B21] hover:bg-[#2C1A1A] text-white font-black rounded-2xl shadow-2xl shadow-red-900/20 transition-all flex items-center gap-4 hover:scale-105"
            >Publicar Prova <CheckCircle className="w-6 h-6" /></button>
        </div>
      </div>
    </div>
  );
};

export default CreateExam;
