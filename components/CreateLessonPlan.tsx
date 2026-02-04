
import React, { useState, useRef } from 'react';
import { User, School, Class, LessonPlan, GradeLevel, Attachment, Descriptor } from '../types';
import { 
  Save, X, BookOpen, Clock, Building2, Users, FileText, Target, Lightbulb, 
  Package, CheckCircle2, List, ClipboardCheck, Paperclip, Image as ImageIcon, 
  File, Trash2, Sparkles, Loader2, FileSearch, Copy, Edit3, Bookmark, Info, GraduationCap, AlertCircle, Plus
} from 'lucide-react';
import { parseLessonPlanFromFile } from '../services/geminiService';

interface CreateLessonPlanProps {
  user: User;
  schools: School[];
  classes: Class[];
  onSave: (plan: LessonPlan) => void;
  onCancel: () => void;
  initialData?: LessonPlan | null;
  isDuplicating?: boolean;
  bnccDescriptors: Record<string, Descriptor[]>;
}

const CreateLessonPlan: React.FC<CreateLessonPlanProps> = ({ 
  user, 
  schools, 
  classes, 
  onSave, 
  onCancel, 
  initialData,
  isDuplicating = false,
  bnccDescriptors
}) => {
  const [schoolId, setSchoolId] = useState(initialData?.schoolId || '');
  const [classId, setClassId] = useState(initialData?.classId || '');
  const [title, setTitle] = useState(initialData?.title || '');
  const [duration, setDuration] = useState(initialData?.duration || '');
  const [discipline, setDiscipline] = useState(initialData?.discipline || '');
  const [descriptorCode, setDescriptorCode] = useState(initialData?.descriptorCode || '');
  
  const [content, setContent] = useState<string[]>(initialData?.content && initialData.content.length > 0 ? initialData.content : ['']);
  const [objectives, setObjectives] = useState<string[]>(initialData?.objectives && initialData.objectives.length > 0 ? initialData.objectives : ['']);

  const [methodology, setMethodology] = useState(initialData?.methodology || '');
  const [development, setDevelopment] = useState(initialData?.development || '');
  const [materials, setMaterials] = useState(initialData?.materials || '');
  const [evaluation, setEvaluation] = useState(initialData?.evaluation || '');
  const [bibliography, setBibliography] = useState(initialData?.bibliography || '');
  const [reflection, setReflection] = useState(initialData?.reflection || '');
  const [attachments, setAttachments] = useState<Attachment[]>(initialData?.attachments || []);
  
  const [isAiLoading, setIsAiLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const filteredClasses = classes.filter(c => c.schoolId === schoolId);
  const selectedClass = classes.find(c => c.id === classId);

  const descriptorsForSubject = discipline ? bnccDescriptors[discipline] || [] : [];
  const selectedDescriptorData = descriptorsForSubject.find(d => d.code === descriptorCode);

  // Handlers for dynamic lists
  const handleItemChange = (setter: React.Dispatch<React.SetStateAction<string[]>>, index: number, value: string) => {
    setter(prev => prev.map((item, i) => i === index ? value : item));
  };
  const addItem = (setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    setter(prev => [...prev, '']);
  };
  const removeItem = (setter: React.Dispatch<React.SetStateAction<string[]>>, index: number) => {
    setter(prev => prev.filter((_, i) => i !== index));
  };


  const handleAiImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAiLoading(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = (reader.result as string).split(',')[1];
        const data = await parseLessonPlanFromFile(base64, file.type);
        
        setTitle(data.title || '');
        setDuration(data.duration || '');
        setContent(data.content ? data.content.split('\n').filter((l: string) => l.trim() !== '') : []);
        setObjectives(data.objectives ? data.objectives.split('\n').filter((l: string) => l.trim() !== '') : []);
        setMethodology(data.methodology || '');
        setDevelopment(data.development || '');
        setMaterials(data.materials || '');
        setEvaluation(data.evaluation || '');
        setBibliography(data.bibliography || '');
      };
      reader.readAsDataURL(file);
    } catch (error) {
      alert('Erro ao processar o arquivo com IA.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolId || !classId || !title || !duration || !discipline) {
      alert('Por favor, preencha as informações básicas.');
      return;
    }

    const finalId = isDuplicating ? `plan-${Date.now()}` : (initialData?.id || `plan-${Date.now()}`);

    const plan: LessonPlan = {
      id: finalId,
      teacherId: user.id,
      schoolId,
      classId,
      gradeLevel: selectedClass?.grade || '1º Ano',
      discipline,
      descriptorCode,
      title: isDuplicating ? `${title} (Cópia)` : title,
      duration,
      content: content.filter(c => c.trim() !== ''),
      objectives: objectives.filter(o => o.trim() !== ''),
      methodology,
      development,
      materials,
      evaluation,
      bibliography,
      reflection,
      attachments,
      createdAt: isDuplicating ? new Date().toISOString() : (initialData?.createdAt || new Date().toISOString())
    };

    onSave(plan);
  };

  const FieldLabel = ({ icon: Icon, label }: { icon: any, label: string }) => (
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-2">
      <Icon className="w-3.5 h-3.5 text-[#B31B21]" /> {label}
    </label>
  );

  return (
    <div className="max-w-5xl mx-auto pb-20 animate-in fade-in duration-500 relative">
      {isAiLoading && (
        <div className="fixed inset-0 bg-[#2C1A1A]/80 backdrop-blur-md z-[200] flex flex-col items-center justify-center text-white p-10">
           <div className="bg-white p-8 rounded-[3rem] shadow-2xl flex flex-col items-center max-w-sm text-center">
              <Loader2 className="w-16 h-16 text-[#B31B21] animate-spin mb-6" />
              <h3 className="text-[#2C1A1A] text-2xl font-black italic uppercase tracking-tighter mb-2">Lensis AI Analisando</h3>
              <p className="text-slate-500 font-bold text-sm">Estruturando seu plano pedagógico...</p>
           </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
             <div className="bg-[#B31B21] p-4 rounded-2xl shadow-xl shadow-red-900/10">
                <FileText className="w-8 h-8 text-white" />
             </div>
             <div>
                <h2 className="text-3xl font-black text-[#2C1A1A] tracking-tighter uppercase italic leading-none">{isDuplicating ? "Duplicar" : initialData?.id ? "Editar" : "Novo"} Plano</h2>
                <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">Lensis System Planning</p>
             </div>
          </div>
          <div className="flex flex-wrap gap-4">
            <input type="file" ref={importInputRef} className="hidden" accept=".pdf,image/*,.docx" onChange={handleAiImport} />
            <button 
              type="button" 
              onClick={() => importInputRef.current?.click()}
              className="px-6 py-4 bg-[#F39200] text-white font-black rounded-2xl shadow-xl hover:bg-amber-600 transition-all flex items-center gap-2 text-xs uppercase tracking-widest"
            >
              <Sparkles className="w-4 h-4" /> Importar via IA
            </button>
            <button type="button" onClick={onCancel} className="px-6 py-4 text-slate-400 font-black uppercase text-xs tracking-widest hover:text-[#B31B21]">Cancelar</button>
            <button type="submit" className="px-8 py-4 bg-[#2C1A1A] text-white font-black rounded-2xl shadow-xl hover:bg-[#B31B21] transition-all flex items-center gap-3 italic uppercase tracking-widest">
              <Save className="w-5 h-5" /> Salvar Plano
            </button>
          </div>
        </div>
        
        {isDuplicating && (
          <div className="bg-emerald-50 p-6 rounded-[2.5rem] border-2 border-dashed border-emerald-200 flex items-center gap-5 animate-in fade-in">
            <Copy className="w-10 h-10 text-emerald-500 shrink-0" />
            <div>
              <h3 className="font-black text-emerald-800 text-lg uppercase tracking-tight">Modo de Duplicação Ativado</h3>
              <p className="text-sm text-emerald-700 font-medium mt-1">
                Você está criando uma cópia de um plano existente. Lembre-se de ajustar a Escola, Turma e outros detalhes necessários antes de salvar.
              </p>
            </div>
          </div>
        )}

        <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <FieldLabel icon={Building2} label="Escola" />
                <select className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 font-black" value={schoolId} onChange={(e) => { setSchoolId(e.target.value); setClassId(''); }}>
                  <option value="">Selecione...</option>
                  {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <FieldLabel icon={Users} label="Turma" />
                <select className="w-full p-4 rounded-2xl border border-slate-200 bg-white font-black" value={classId} onChange={(e) => setClassId(e.target.value)} disabled={!schoolId}>
                  <option value="">Selecione...</option>
                  {filteredClasses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <FieldLabel icon={BookOpen} label="Disciplina" />
                <select className="w-full p-4 rounded-2xl border border-slate-200 bg-white font-black" value={discipline} onChange={(e) => { setDiscipline(e.target.value); setDescriptorCode(''); }}>
                  <option value="">Selecione...</option>
                  {Object.keys(bnccDescriptors).map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
           </div>
        </div>

        <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-10">
           <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="md:col-span-3 space-y-2">
                <FieldLabel icon={FileText} label="Título da Aula" />
                <input className="w-full p-4 rounded-2xl border border-slate-200 font-black text-slate-700" value={title} onChange={e => setTitle(e.target.value)} placeholder="Tema da aula..." />
              </div>
              <div className="space-y-2">
                <FieldLabel icon={Clock} label="Duração" />
                <input className="w-full p-4 rounded-2xl border border-slate-200 font-black text-slate-700 text-center" value={duration} onChange={e => setDuration(e.target.value)} placeholder="Ex: 2 h/a" />
              </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-4">
                <FieldLabel icon={ClipboardCheck} label="Conteúdo" />
                {content.map((item, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input 
                      type="text"
                      className="w-full p-3 rounded-xl border border-slate-200 font-bold"
                      value={item}
                      onChange={e => handleItemChange(setContent, index, e.target.value)}
                    />
                    <button type="button" onClick={() => removeItem(setContent, index)} className="p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
                <button type="button" onClick={() => addItem(setContent)} className="text-xs font-black text-emerald-600 flex items-center gap-1 hover:underline pt-2"><Plus className="w-3 h-3"/> Adicionar Conteúdo</button>
              </div>
              <div className="space-y-4">
                <FieldLabel icon={Target} label="Objetivos" />
                 {objectives.map((item, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input 
                      type="text"
                      className="w-full p-3 rounded-xl border border-slate-200 font-bold"
                      value={item}
                      onChange={e => handleItemChange(setObjectives, index, e.target.value)}
                    />
                    <button type="button" onClick={() => removeItem(setObjectives, index)} className="p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
                <button type="button" onClick={() => addItem(setObjectives)} className="text-xs font-black text-emerald-600 flex items-center gap-1 hover:underline pt-2"><Plus className="w-3 h-3"/> Adicionar Objetivo</button>
              </div>
           </div>

           <div className="space-y-2">
              <FieldLabel icon={BookOpen} label="Bibliografia e Referências" />
              <textarea 
                className="w-full h-24 p-4 rounded-2xl border border-slate-200 font-bold" 
                value={bibliography} 
                onChange={e => setBibliography(e.target.value)} 
                placeholder="Fontes, livros, links..."
              />
           </div>

           <div className="pt-8 border-t border-slate-50 bg-[#F39200]/5 -mx-10 -mb-10 p-10">
              <FieldLabel icon={Target} label="Diário de Bordo / Reflexão" />
              <textarea 
                className="w-full h-32 p-8 rounded-[2.5rem] border-2 border-dashed border-[#F39200]/30 bg-white font-medium italic" 
                placeholder="Registro de evidências pós-aula..."
                value={reflection} onChange={e => setReflection(e.target.value)} 
              />
           </div>
        </div>
      </form>
    </div>
  );
};

export default CreateLessonPlan;
