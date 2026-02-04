
import React, { useState } from 'react';
import { User, School, Class, LessonPlan, Descriptor } from '../types';
import { Plus, Calendar, FileText, ChevronRight, Clock, MapPin, Users, Trash2, Edit3, ClipboardList, Building2, Copy, Bookmark, Sparkles, BrainCircuit, WifiOff, FileDown } from 'lucide-react';
import CreateLessonPlan from './CreateLessonPlan';
import AIGenerationModal from './AIGenerationModal';

interface PlanningModuleProps {
  user: User;
  schools: School[];
  classes: Class[];
  bnccDescriptors: Record<string, Descriptor[]>;
}

const PlanningModule: React.FC<PlanningModuleProps> = ({ user, schools, classes, bnccDescriptors }) => {
  const [activeView, setActiveView] = useState<'LIST' | 'CREATE_LESSON'>('LIST');
  const [lessonPlans, setLessonPlans] = useState<LessonPlan[]>([]);
  const [editingPlan, setEditingPlan] = useState<LessonPlan | null>(null);
  const [isDuplicating, setIsDuplicating] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);

  const teacherSchools = schools.filter(s => user.schoolIds?.includes(s.id));
  const teacherClasses = classes.filter(c => user.classIds?.includes(c.id));

  const handleSaveLesson = (plan: LessonPlan) => {
    setLessonPlans(prev => {
      const exists = prev.some(p => p.id === plan.id);
      if (exists) return prev.map(p => p.id === plan.id ? plan : p);
      return [plan, ...prev];
    });
    setActiveView('LIST');
    setEditingPlan(null);
    setIsDuplicating(false);
  };

  const handleAiGeneratedPlan = (data: any) => {
    // Prepara um plano de aula com os dados da IA, mas não o salva ainda.
    // Abre o editor para o professor refinar e vincular a uma turma.
    setEditingPlan({
      ...data,
      id: '', // Deixa o ID em branco para indicar que é novo
      teacherId: user.id,
      createdAt: new Date().toISOString(),
      content: data.content ? data.content.split('\n').filter((l: string) => l.trim() !== '') : [],
      objectives: data.objectives ? data.objectives.split('\n').filter((l: string) => l.trim() !== '') : [],
    } as LessonPlan);
    setIsDuplicating(false);
    setActiveView('CREATE_LESSON');
  };

  const handleDelete = (id: string) => {
    if (confirm('Deseja excluir este planejamento?')) {
      setLessonPlans(prev => prev.filter(p => p.id !== id));
    }
  };

  const handleDuplicate = (plan: LessonPlan) => {
    setEditingPlan(plan);
    setIsDuplicating(true);
    setActiveView('CREATE_LESSON');
  };

  const handlePrintPlan = (plan: LessonPlan) => {
    const school = schools.find(s => s.id === plan.schoolId);
    const schoolName = school?.name || 'N/A';
    const className = classes.find(c => c.id === plan.classId)?.name || 'N/A';
    const logoSrc = school?.logoUrl || 'https://biteduc.com.br/download/logLensis.png';

    const contentHtml = `<ul>${plan.content.map(c => `<li>${c}</li>`).join('')}</ul>`;
    const objectivesHtml = `<ul>${plan.objectives.map(o => `<li>${o}</li>`).join('')}</ul>`;

    const htmlContent = `
        <html>
            <head>
                <title>Plano de Aula: ${plan.title}</title>
                <style>
                    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; margin: 2rem; color: #333; }
                    @page { size: A4; margin: 1in; }
                    h1, h2, h3 { color: #2C1A1A; }
                    h1 { font-size: 24px; border-bottom: 2px solid #B31B21; padding-bottom: 8px; text-align: center; }
                    h3 { font-size: 20px; text-align: center; margin-top: -10px; margin-bottom: 2rem;}
                    h2 { font-size: 16px; color: #B31B21; margin-top: 2rem; border-left: 4px solid #F39200; padding-left: 12px; text-transform: uppercase; }
                    .header-info { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; background: #f9fafb; padding: 1rem; border-radius: 8px; margin-bottom: 2rem; border: 1px solid #e5e7eb; }
                    .header-info div { }
                    .header-info strong { display: block; font-size: 11px; color: #6b7280; text-transform: uppercase; margin-bottom: 4px; }
                    .header-info span { font-size: 14px; color: #11182c; font-weight: bold; }
                    ul { list-style-type: disc; padding-left: 20px; }
                    li { margin-bottom: 8px; font-size: 14px; line-height: 1.6; }
                    p { font-size: 14px; line-height: 1.6; white-space: pre-wrap; }
                    img.logo { max-height: 60px; max-width: 200px; object-fit: contain; margin: 0 auto 1rem; display: block; }
                </style>
            </head>
            <body>
                <img src="${logoSrc}" alt="Logo" class="logo" />
                <h1>Plano de Aula</h1>
                <h3>${plan.title}</h3>
                <div class="header-info">
                    <div><strong>Escola:</strong> <span>${schoolName}</span></div>
                    <div><strong>Turma:</strong> <span>${className}</span></div>
                    <div><strong>Disciplina:</strong> <span>${plan.discipline}</span></div>
                    <div><strong>Duração:</strong> <span>${plan.duration}</span></div>
                </div>
                
                <h2>Conteúdo Programático</h2>
                ${plan.content.length > 0 ? contentHtml : '<p>Não especificado.</p>'}
                
                <h2>Objetivos de Aprendizagem</h2>
                ${plan.objectives.length > 0 ? objectivesHtml : '<p>Não especificado.</p>'}

                <h2>Metodologia</h2>
                <p>${plan.methodology || 'Não especificado.'}</p>

                <h2>Recursos e Materiais</h2>
                <p>${plan.materials || 'Não especificado.'}</p>

                <h2>Avaliação</h2>
                <p>${plan.evaluation || 'Não especificado.'}</p>

                <h2>Bibliografia</h2>
                <p>${plan.bibliography || 'Não especificado.'}</p>
            </body>
        </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
    }
  };

  if (activeView === 'CREATE_LESSON') {
    return (
      <CreateLessonPlan 
        user={user} 
        schools={teacherSchools} 
        classes={teacherClasses}
        onSave={handleSaveLesson}
        onCancel={() => { 
          setActiveView('LIST'); 
          setEditingPlan(null); 
          setIsDuplicating(false); 
        }}
        initialData={editingPlan}
        isDuplicating={isDuplicating}
        bnccDescriptors={bnccDescriptors}
      />
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {showAiModal && <AIGenerationModal user={user} onClose={() => setShowAiModal(false)} onGenerate={handleAiGeneratedPlan} />}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-black text-[#2C1A1A] tracking-tighter uppercase italic">Central de Planejamento</h2>
          <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">Planos de Aula & Ementas de Curso</p>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={() => setShowAiModal(true)}
            className="px-6 py-4 bg-amber-500 text-white font-black rounded-2xl shadow-xl shadow-amber-900/20 flex items-center gap-3 hover:scale-105 transition-transform uppercase text-xs tracking-widest"
          >
            <Sparkles className="w-5 h-5" /> Criar com IA
          </button>
          <button 
            onClick={() => {
              setEditingPlan(null);
              setIsDuplicating(false);
              setActiveView('CREATE_LESSON');
            }}
            className="px-6 py-4 bg-[#B31B21] text-white font-black rounded-2xl shadow-xl shadow-red-900/20 flex items-center gap-3 hover:scale-105 transition-transform uppercase text-xs tracking-widest"
          >
            <Plus className="w-5 h-5" /> Novo Plano
          </button>
        </div>
      </div>
      
      {lessonPlans.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lessonPlans.map(plan => (
            <div key={plan.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 hover:border-[#B31B21]/30 transition-all group shadow-sm hover:shadow-xl relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 left-0 w-2 h-full bg-[#B31B21] opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div>
                <div className="flex justify-between items-start mb-6">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-black bg-[#F39200]/10 text-[#F39200] px-3 py-1.5 rounded-xl border border-[#F39200]/20 uppercase tracking-widest w-fit">
                      {plan.duration}
                    </span>
                    {plan.descriptorCode && (
                       <span className="text-[10px] font-black bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-xl border border-indigo-100 uppercase tracking-widest w-fit flex items-center gap-1.5">
                         <Bookmark className="w-3 h-3" /> {plan.descriptorCode}
                       </span>
                    )}
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handlePrintPlan(plan)} title="Gerar PDF" className="p-2 text-slate-400 hover:text-emerald-600 rounded-lg"><FileDown className="w-4 h-4"/></button>
                    <button onClick={() => handleDuplicate(plan)} title="Duplicar" className="p-2 text-slate-400 hover:text-blue-600 rounded-lg"><Copy className="w-4 h-4"/></button>
                    <button onClick={() => { setEditingPlan(plan); setIsDuplicating(false); setActiveView('CREATE_LESSON'); }} className="p-2 text-slate-400 hover:text-blue-600 rounded-lg"><Edit3 className="w-4 h-4"/></button>
                    <button onClick={() => handleDelete(plan.id)} className="p-2 text-slate-400 hover:text-red-600 rounded-lg"><Trash2 className="w-4 h-4"/></button>
                  </div>
                </div>
                <h3 className="text-xl font-black text-[#2C1A1A] italic uppercase leading-tight mb-4">{plan.title}</h3>
                <div className="space-y-2">
                   <div className="flex items-center gap-2 text-xs font-bold text-slate-500"><Building2 className="w-3.5 h-3.5" /> {schools.find(s => s.id === plan.schoolId)?.name}</div>
                   <div className="flex items-center gap-2 text-xs font-bold text-[#B31B21]"><Users className="w-3.5 h-3.5" /> {classes.find(c => c.id === plan.classId)?.name} • {plan.gradeLevel}</div>
                </div>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Criado em: {new Date(plan.createdAt).toLocaleDateString()}</p>
                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center bg-white p-12 rounded-[3rem] border border-slate-100 shadow-sm">
           <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-slate-100">
              <ClipboardList className="w-10 h-10 text-slate-300" />
           </div>
           <h3 className="text-2xl font-black text-[#2C1A1A] italic uppercase tracking-tighter">Sua Central de Planejamento está vazia</h3>
           <p className="text-slate-500 mt-2 max-w-lg mx-auto">Comece a organizar suas aulas ou use nosso assistente para acelerar o processo.</p>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto mt-10">
              <button onClick={() => setShowAiModal(true)} className="bg-amber-50/50 border-2 border-amber-100 p-8 rounded-[2rem] text-left hover:border-amber-400 hover:bg-amber-50 transition-all group">
                 <div className="bg-amber-500 p-3 rounded-2xl w-fit mb-4 shadow-lg shadow-amber-900/10"><Sparkles className="w-6 h-6 text-white"/></div>
                 <h4 className="font-black text-[#2C1A1A] text-lg">Gerar via Nuvem (Lensis AI)</h4>
                 <p className="text-sm text-slate-500 mt-1 font-medium">Use o poder do Gemini para criar planos completos em segundos. Ideal para agilidade e criatividade.</p>
              </button>
              <div className="bg-slate-50 border-2 border-slate-100 p-8 rounded-[2rem] text-left relative overflow-hidden cursor-not-allowed">
                 <div className="absolute top-2 right-2 text-[8px] font-black uppercase tracking-widest bg-slate-200 text-slate-500 px-2 py-0.5 rounded-full">Em Breve</div>
                 <div className="bg-slate-200 p-3 rounded-2xl w-fit mb-4"><BrainCircuit className="w-6 h-6 text-slate-500"/></div>
                 <h4 className="font-black text-slate-400 text-lg">Gerar Localmente (DeepSeek)</h4>
                 <p className="text-sm text-slate-400 mt-1 font-medium">Processamento no seu aparelho, garantindo privacidade total e funcionamento offline. (Em desenvolvimento)</p>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default PlanningModule;