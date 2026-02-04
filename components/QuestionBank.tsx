
import React, { useState } from 'react';
import { Question, User, Descriptor } from '../types';
import { MOCK_QUESTIONS } from '../constants';
import { Plus, Search, Sparkles, SlidersHorizontal, Trash2, Edit3, Bookmark, Upload, Download, FileSearch, BarChart4, Paperclip } from 'lucide-react';
import { generateQuestionWithAI } from '../services/geminiService';
import CreateQuestion from './CreateQuestion';
import ImportQuestionsModal from './ImportQuestionsModal';
import ExportQuestionsModal from './ExportQuestionsModal';
import ImportSaebModal from './ImportSaebModal';

interface QuestionBankProps {
  user: User;
  globalDescriptors: Record<string, Descriptor[]>;
}

const QuestionBank: React.FC<QuestionBankProps> = ({ user, globalDescriptors }) => {
  const [questions, setQuestions] = useState<Question[]>(MOCK_QUESTIONS);
  const [searchTerm, setSearchTerm] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isSaebImporting, setIsSaebImporting] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Partial<Question> | null>(null);

  const handleAIQuestion = async () => {
    setIsGenerating(true);
    try {
      const newQ = await generateQuestionWithAI('Matemática', 'Análise Combinatória');
      const random = Math.floor(1000 + Math.random() * 9000);
      const formattedQ: Question = {
        id: `q-${Date.now()}`,
        code: `QST-AI-${random}`,
        ...newQ,
        subject: 'Matemática',
        descriptor: 'EM13MAT302',
        difficulty: 'Médio',
        author: 'Lensis AI Expert',
        tags: ['Análise Combinatória', 'AI Generated'],
        createdAt: new Date().toISOString()
      };
      setQuestions([formattedQ, ...questions]);
    } catch (err) {
      console.error(err);
      alert('Falha ao gerar questão.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveQuestion = (newQ: Question) => {
    setQuestions(prev => {
      const exists = prev.some(q => q.id === newQ.id);
      if (exists) {
        return prev.map(q => q.id === newQ.id ? newQ : q);
      }
      return [newQ, ...prev];
    });
    setIsCreating(false);
    setEditingQuestion(null);
  };

  const handleSaebImported = (items: any[]) => {
    setIsSaebImporting(false);
    const newQuestions: Question[] = items.map((item, idx) => {
      const random = Math.floor(1000 + Math.random() * 9000);
      return {
        id: `q-saeb-${Date.now()}-${idx}`,
        code: `SAEB-${random}`,
        ...item,
        author: user.name,
        tags: ['SAEB Import', item.subject],
        createdAt: new Date().toISOString(),
        parameters: item.parameters || { a: 1, b: 0, c: 0.2 }
      };
    });
    setQuestions(prev => [...newQuestions, ...prev]);
  };

  const handleDelete = (id: string) => {
    if (confirm('Deseja realmente excluir este item?')) {
      setQuestions(prev => prev.filter(q => q.id !== id));
    }
  };

  const handleEdit = (q: Question) => {
    setEditingQuestion(q);
    setIsCreating(true);
  };

  if (isCreating) {
    return (
      <CreateQuestion 
        user={user} 
        onSave={handleSaveQuestion} 
        onCancel={() => { setIsCreating(false); setEditingQuestion(null); }}
        customDescriptors={globalDescriptors}
        initialData={editingQuestion || {}}
      />
    );
  }

  const filteredQuestions = questions.filter(q => 
    q.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.descriptor.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {isImporting && <ImportQuestionsModal user={user} onImport={qs => { setQuestions([...qs, ...questions]); setIsImporting(false); }} onClose={() => setIsImporting(false)} />}
      {isExporting && <ExportQuestionsModal questions={filteredQuestions} onClose={() => setIsExporting(false)} />}
      {isSaebImporting && <ImportSaebModal onImport={handleSaebImported} onClose={() => setIsSaebImporting(false)} />}
      
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Buscar por código, descritor, conteúdo..."
            className="w-full pl-14 pr-6 py-4 bg-white border border-slate-100 rounded-3xl focus:ring-2 focus:ring-[#B31B21]/20 transition-all outline-none shadow-sm font-bold text-slate-700"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={() => setIsSaebImporting(true)}
            className="flex items-center gap-2 px-6 py-4 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg"
          >
            <FileSearch className="w-4 h-4" /> Importar em Lote (IA)
          </button>
           <button 
            onClick={() => setIsExporting(true)}
            className="flex items-center gap-2 px-6 py-4 bg-slate-600 hover:bg-slate-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg"
          >
            <Download className="w-4 h-4" /> Exportar Questões
          </button>
          <button
            onClick={handleAIQuestion}
            disabled={isGenerating}
            className="flex items-center gap-2 px-6 py-4 bg-sky-500 hover:bg-sky-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg disabled:opacity-50"
          >
            {isGenerating ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            Gerar com IA
          </button>
          <button 
            onClick={() => { setEditingQuestion(null); setIsCreating(true); }}
            className="flex items-center gap-2 px-8 py-4 bg-[#B31B21] hover:bg-red-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg"
          >
            <Plus className="w-5 h-5" /> Novo Item
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {filteredQuestions.map((q) => (
          <div key={q.id} className="bg-white border border-slate-100 p-8 rounded-[3rem] hover:border-[#B31B21]/30 transition-all group shadow-sm hover:shadow-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-2 h-full bg-[#B31B21] opacity-0 group-hover:opacity-100 transition-opacity"></div>
            
            <div className="flex items-start justify-between">
              <div className="space-y-4 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#B31B21] bg-red-50 px-3 py-1.5 rounded-xl border border-red-100">
                    {q.code}
                  </span>
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100">
                    <Bookmark className="w-3 h-3" />
                    {q.descriptor}
                  </div>
                  {q.scaleScore && (
                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-600 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
                      Escala SAEB: {q.scaleScore}
                    </span>
                  )}
                </div>
                <p className="text-slate-800 font-black text-xl leading-relaxed italic">{q.text}</p>
                
                <div className="flex flex-wrap gap-6 mt-6 py-5 border-t border-slate-50 items-center justify-between">
                  <div className="flex gap-4">
                    <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
                      <SlidersHorizontal className="w-4 h-4 text-[#B31B21]" />
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                        TRI: <span className="text-[#B31B21]">{q.parameters.a} | {q.parameters.b} | {q.parameters.c}</span>
                      </span>
                    </div>
                    {q.attachments && q.attachments.length > 0 && (
                      <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
                        <Paperclip className="w-4 h-4 text-[#B31B21]" />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                          {q.attachments.length} ANEXO(S)
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                     <button onClick={() => handleEdit(q)} className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                        <Edit3 className="w-5 h-5" />
                     </button>
                     <button onClick={() => handleDelete(q.id)} className="p-3 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all">
                        <Trash2 className="w-5 h-5" />
                     </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuestionBank;
