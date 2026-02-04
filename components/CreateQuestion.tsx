
import React, { useState, useEffect, useRef } from 'react';
import { User, Question, QuestionDifficulty, Attachment, Descriptor, TCTIndices } from '../types';
import { 
  Save, 
  X, 
  Image as ImageIcon, 
  FileText, 
  CheckCircle2, 
  AlertCircle,
  Hash,
  User as UserIcon,
  Tag as TagIcon,
  BookOpen,
  Info,
  ShieldAlert,
  BarChart4,
  Zap,
  Paperclip,
  Upload,
  Trash2,
  File
} from 'lucide-react';

interface CreateQuestionProps {
  user: User;
  onSave: (question: Question) => void;
  onCancel: () => void;
  customDescriptors: Record<string, Descriptor[]>;
  initialData?: Partial<Question>;
}

const CreateQuestion: React.FC<CreateQuestionProps> = ({ user, onSave, onCancel, customDescriptors, initialData }) => {
  const [code, setCode] = useState(initialData?.code || '');
  const [text, setText] = useState(initialData?.text || '');
  const [selectedSubject, setSelectedSubject] = useState(initialData?.subject || '');
  const [selectedDescriptor, setSelectedDescriptor] = useState(initialData?.descriptor || '');
  const [difficulty, setDifficulty] = useState<QuestionDifficulty>(initialData?.difficulty || 'Médio');
  
  const initialOptions = initialData?.options || [];
  const paddedOptions = [...initialOptions, ...Array(Math.max(0, 5 - initialOptions.length)).fill('')];
  const [options, setOptions] = useState<string[]>(paddedOptions);

  const [correctAnswer, setCorrectAnswer] = useState<number | null>(initialData?.correctAnswer ?? null);
  const [tags, setTags] = useState<string>(initialData?.tags?.join(', ') || '');
  const [attachments, setAttachments] = useState<Attachment[]>(initialData?.attachments || []);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Parâmetros SAEB
  const [scaleScore, setScaleScore] = useState<number>(initialData?.scaleScore || 0);
  const [tct, setTct] = useState<TCTIndices>(initialData?.tct || { difi: 0, discr: 0, bis: 0 });
  const [triParams, setTriParams] = useState(initialData?.parameters || { a: 1, b: 0, c: 0.2 });

  const allowedSubjects = user.disciplines || [];
  const descriptorsForSubject = selectedSubject ? customDescriptors[selectedSubject] || [] : [];
  const hasDescriptors = descriptorsForSubject.length > 0;

  useEffect(() => {
    if (!initialData?.code) {
      const random = Math.floor(1000 + Math.random() * 9000);
      const year = new Date().getFullYear();
      setCode(`QST-${year}-${random}`);
    }
    
    if (allowedSubjects.length === 1 && !selectedSubject) {
      setSelectedSubject(allowedSubjects[0]);
    }
  }, [allowedSubjects, initialData, selectedSubject]);

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const type: Attachment['type'] = file.type.includes('image') ? 'image' :
                                       file.type.includes('pdf') ? 'pdf' :
                                       'other';
        
        const newAttachment: Attachment = {
          id: `att-${Date.now()}-${Math.random()}`,
          name: file.name,
          type: type,
          url: reader.result as string
        };
        setAttachments(prev => [...prev, newAttachment]);
      };
      reader.readAsDataURL(file);
    });
    
    if (e.target) e.target.value = '';
  };

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!text || correctAnswer === null || !selectedSubject) {
      alert('Por favor, preencha o enunciado, a disciplina e a resposta correta.');
      return;
    }

    const newQuestion: Question = {
      id: initialData?.id || `q-${Date.now()}`,
      code,
      text,
      subject: selectedSubject,
      descriptor: selectedDescriptor || 'N/A',
      difficulty,
      options: options.filter(opt => opt.trim() !== ''),
      correctAnswer,
      author: user.name,
      tags: tags.split(',').map(t => t.trim()).filter(t => t),
      attachments,
      scaleScore,
      tct,
      createdAt: initialData?.createdAt || new Date().toISOString(),
      parameters: triParams
    };

    onSave(newQuestion);
  };

  return (
    <div className="max-w-5xl mx-auto pb-20 animate-in fade-in duration-500">
      <form onSubmit={handleSubmit} className="space-y-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
             <div className="bg-[#B31B21] p-4 rounded-2xl shadow-xl shadow-red-900/10">
                <Zap className="w-8 h-8 text-white" />
             </div>
             <div>
                <h2 className="text-3xl font-black text-[#2C1A1A] tracking-tighter uppercase italic leading-none">
                  {initialData?.id ? 'Editar Item do Banco' : 'Novo Item para o Banco'}
                </h2>
                <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">
                  Gerencie os detalhes do item, incluindo parâmetros estatísticos.
                </p>
             </div>
          </div>
          <div className="flex gap-4">
            <button type="button" onClick={onCancel} className="px-8 py-4 text-slate-400 font-black uppercase text-xs tracking-widest hover:text-[#B31B21]">Cancelar</button>
            <button type="submit" className="px-10 py-4 bg-[#2C1A1A] text-white font-black rounded-2xl shadow-xl hover:bg-[#B31B21] transition-all flex items-center gap-3 italic uppercase tracking-widest">
              <Save className="w-5 h-5" /> Salvar Item
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            
            {/* Alinhamento Pedagógico SAEB */}
            <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-8">
              <div className="flex items-center gap-3">
                <BookOpen className="w-5 h-5 text-[#B31B21]" />
                <h3 className="font-black text-[#2C1A1A] uppercase italic">Matriz de Referência</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Disciplina</label>
                  <select 
                    className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 font-black text-slate-700 outline-none"
                    value={selectedSubject}
                    onChange={(e) => { setSelectedSubject(e.target.value); setSelectedDescriptor(''); }}
                  >
                    <option value="">Selecione...</option>
                    {allowedSubjects.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Descritor SAEB</label>
                  <select 
                    className="w-full p-4 rounded-2xl border border-slate-200 bg-white font-bold outline-none"
                    value={selectedDescriptor}
                    onChange={(e) => setSelectedDescriptor(e.target.value)}
                  >
                    <option value="">Vincular Código...</option>
                    {descriptorsForSubject.map(d => <option key={d.code} value={d.code}>{d.code} - {d.title}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Editor de Enunciado */}
            <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-6">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Corpo do Item (OCR Extraído)</label>
              <textarea 
                className="w-full h-64 p-8 rounded-[2.5rem] border border-slate-100 focus:ring-2 focus:ring-[#B31B21]/10 outline-none resize-none text-xl leading-relaxed italic font-medium bg-slate-50/30"
                placeholder="Insira o texto base, o comando e as referências..."
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>

            {/* Alternativas de Resposta */}
            <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-6">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Distratores e Gabarito</label>
              <div className="space-y-4">
                {options.map((option, idx) => (
                  <div key={idx} className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setCorrectAnswer(idx)}
                      className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center transition-all shrink-0 ${
                        correctAnswer === idx 
                        ? 'bg-[#B31B21] border-[#B31B21] text-white shadow-xl shadow-red-900/20 rotate-6' 
                        : 'bg-white border-slate-100 text-slate-300 hover:border-red-200'
                      }`}
                    >
                      <span className="font-black text-xl italic">{String.fromCharCode(65 + idx)}</span>
                    </button>
                    <input 
                      type="text"
                      className={`flex-1 p-4 rounded-2xl border transition-all outline-none font-bold ${
                        correctAnswer === idx ? 'border-[#B31B21]/20 bg-red-50/20 text-[#B31B21]' : 'border-slate-50 focus:border-red-100'
                      }`}
                      placeholder={`Alternativa ${String.fromCharCode(65 + idx)}`}
                      value={option}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Anexos de Mídia */}
            <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Anexos e Mídia</label>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  multiple 
                  accept="image/*,.pdf" 
                  onChange={handleFileUpload} 
                />
                <button 
                  type="button" 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-black text-xs uppercase tracking-widest transition-all"
                >
                  <Upload className="w-4 h-4" /> Adicionar Anexo
                </button>
              </div>

              {attachments.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {attachments.map(att => (
                    <div key={att.id} className="bg-slate-50/70 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-3 truncate">
                        {att.type === 'image' && <ImageIcon className="w-5 h-5 text-blue-500 shrink-0" />}
                        {att.type === 'pdf' && <FileText className="w-5 h-5 text-red-500 shrink-0" />}
                        {att.type === 'other' && <File className="w-5 h-5 text-slate-500 shrink-0" />}
                        <span className="text-sm font-bold text-slate-700 truncate">{att.name}</span>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => removeAttachment(att.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 border-2 border-dashed border-slate-100 rounded-2xl">
                  <Paperclip className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-slate-400 font-medium text-sm">Nenhum arquivo anexado.</p>
                </div>
              )}
            </div>

          </div>

          <div className="space-y-10">
            {/* Estatísticas do Item (MEC/SAEB) */}
            <div className="bg-[#2C1A1A] p-10 rounded-[3rem] shadow-2xl space-y-8 text-white relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-5"><BarChart4 className="w-48 h-48" /></div>
               <div className="flex items-center gap-3 relative z-10">
                  <BarChart4 className="w-5 h-5 text-[#F39200]" />
                  <h3 className="font-black uppercase italic tracking-tighter">Parâmetros Estatísticos</h3>
               </div>

               <div className="space-y-6 relative z-10">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em]">Dificuldade na Escala</label>
                    <div className="flex items-center gap-3 bg-white/10 p-4 rounded-2xl border border-white/10">
                       <span className="font-black text-[#F39200] text-xl">R$</span>
                       <input 
                        type="number" step="0.01"
                        className="bg-transparent outline-none font-black text-2xl w-full text-white"
                        value={scaleScore} onChange={e => setScaleScore(parseFloat(e.target.value))}
                       />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                        <label className="text-[8px] font-black text-slate-500 uppercase block mb-1">DIFI (TCT)</label>
                        <input type="number" step="0.01" className="bg-transparent outline-none font-black text-white w-full" value={tct.difi} onChange={e => setTct({...tct, difi: parseFloat(e.target.value)})} />
                     </div>
                     <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                        <label className="text-[8px] font-black text-slate-500 uppercase block mb-1">DISCR (TCT)</label>
                        <input type="number" step="0.01" className="bg-transparent outline-none font-black text-white w-full" value={tct.discr} onChange={e => setTct({...tct, discr: parseFloat(e.target.value)})} />
                     </div>
                  </div>

                  <div className="p-6 bg-[#B31B21]/20 rounded-2xl border border-[#B31B21]/30">
                     <p className="text-[10px] font-black text-red-300 uppercase tracking-widest mb-4">TRI - Modelo 3PL</p>
                     <div className="grid grid-cols-3 gap-2">
                        <div className="text-center">
                           <input type="number" step="0.01" className="bg-transparent text-center font-black text-white w-full" value={triParams.a} onChange={e => setTriParams({...triParams, a: parseFloat(e.target.value)})} />
                           <p className="text-[8px] font-bold text-slate-500">Discrim. (a)</p>
                        </div>
                        <div className="text-center border-x border-white/10">
                           <input type="number" step="0.01" className="bg-transparent text-center font-black text-white w-full" value={triParams.b} onChange={e => setTriParams({...triParams, b: parseFloat(e.target.value)})} />
                           <p className="text-[8px] font-bold text-slate-500">Dificult. (b)</p>
                        </div>
                        <div className="text-center">
                           <input type="number" step="0.01" className="bg-transparent text-center font-black text-white w-full" value={triParams.c} onChange={e => setTriParams({...triParams, c: parseFloat(e.target.value)})} />
                           <p className="text-[8px] font-bold text-slate-500">Acerto (c)</p>
                        </div>
                     </div>
                  </div>
               </div>
            </div>

            <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-6">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nível Qualitativo</label>
                <div className="grid grid-cols-1 gap-2">
                  {(['Fácil', 'Médio', 'Difícil'] as QuestionDifficulty[]).map((d) => (
                    <button
                      key={d} type="button" onClick={() => setDifficulty(d)}
                      className={`py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border-2 ${
                        difficulty === d ? 'bg-[#B31B21] border-[#B31B21] text-white shadow-lg' : 'bg-white border-slate-50 text-slate-400 hover:border-red-100'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateQuestion;
