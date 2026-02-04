
import React, { useState } from 'react';
import { Class, School, GradeLevel, Shift, User } from '../types';
import { GRADE_LEVELS, SHIFTS } from '../constants';
import { Plus, Search, Users, Trash2, Edit3, X, Save, Clock, BookOpen, Building2 } from 'lucide-react';

interface ClassManagementProps {
  classes: Class[];
  schools: School[];
  teachers: User[];
  onSave: (cls: Class) => void;
  onDelete: (id: string) => void;
}

const ClassManagement: React.FC<ClassManagementProps> = ({ classes, schools, teachers, onSave, onDelete }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [schoolId, setSchoolId] = useState('');
  const [grade, setGrade] = useState<GradeLevel>(GRADE_LEVELS[0]);
  const [shift, setShift] = useState<Shift>(SHIFTS[0]);
  const [teacherIds, setTeacherIds] = useState<string[]>([]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !schoolId) {
        alert('Nome da turma e escola são obrigatórios.');
        return;
    }

    onSave({
      id: editingId || `class-${Date.now()}`,
      name,
      schoolId,
      grade,
      shift,
      teacherIds,
      studentIds: editingId ? classes.find(c => c.id === editingId)?.studentIds || [] : []
    });

    resetForm();
  };

  const resetForm = () => {
    setIsAdding(false);
    setEditingId(null);
    setName('');
    setSchoolId('');
    setGrade(GRADE_LEVELS[0]);
    setShift(SHIFTS[0]);
    setTeacherIds([]);
  };

  const handleEdit = (cls: Class) => {
    setEditingId(cls.id);
    setName(cls.name);
    setSchoolId(cls.schoolId);
    setGrade(cls.grade);
    setShift(cls.shift);
    setTeacherIds(cls.teacherIds);
    setIsAdding(true);
  };
  
  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta turma? Esta ação não pode ser desfeita.')) {
        onDelete(id);
    }
  }

  const filtered = classes.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    schools.find(s => s.id === c.schoolId)?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const availableTeachers = teachers.filter(t => t.schoolIds?.includes(schoolId));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-800">Gestão de Turmas</h2>
          <p className="text-slate-500">Configure séries, turnos e atribuições de professores.</p>
        </div>
        {!isAdding && (
          <button 
            onClick={() => { setEditingId(null); setIsAdding(true); resetForm(); }}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg transition-all"
          >
            <Plus className="w-5 h-5" /> Abrir Turma
          </button>
        )}
      </div>

      {isAdding && (
        <div className="bg-white p-8 rounded-3xl border-2 border-indigo-500 shadow-xl animate-in zoom-in-95">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Users className="text-indigo-600" /> {editingId ? 'Editar Turma' : 'Cadastrar Nova Turma'}
            </h3>
            <button onClick={resetForm} className="text-slate-400 hover:text-red-500"><X /></button>
          </div>
          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-500 uppercase">Nome da Turma</label>
                <input 
                  className="w-full p-3.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
                  value={name} onChange={e => setName(e.target.value)} placeholder="Ex: Turma 302" required
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-500 uppercase">Escola</label>
                <select 
                  className="w-full p-3.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 font-bold bg-white"
                  value={schoolId} onChange={e => setSchoolId(e.target.value)} required
                >
                  <option value="">Selecione...</option>
                  {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-500 uppercase">Série / Ano</label>
                <select 
                  className="w-full p-3.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 font-bold bg-white"
                  value={grade} onChange={e => setGrade(e.target.value as GradeLevel)}
                >
                  {GRADE_LEVELS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-500 uppercase">Turno</label>
                <select 
                  className="w-full p-3.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 font-bold bg-white"
                  value={shift} onChange={e => setShift(e.target.value as Shift)}
                >
                  {SHIFTS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-500 uppercase">Professores Responsáveis</label>
              <div className="flex flex-wrap gap-2 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                {availableTeachers.length > 0 ? availableTeachers.map(teacher => (
                  <label key={teacher.id} className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 cursor-pointer hover:border-indigo-300 transition-colors">
                    <input 
                      type="checkbox" 
                      className="rounded text-indigo-600"
                      checked={teacherIds.includes(teacher.id)}
                      onChange={e => {
                        if (e.target.checked) setTeacherIds([...teacherIds, teacher.id]);
                        else setTeacherIds(teacherIds.filter(id => id !== teacher.id));
                      }}
                    />
                    <span className="text-sm font-bold text-slate-700">{teacher.name}</span>
                  </label>
                )) : (
                    <p className="text-slate-400 text-sm italic p-2">{schoolId ? 'Nenhum professor vinculado a esta escola.' : 'Selecione uma escola para ver os professores.'}</p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <button type="button" onClick={resetForm} className="px-6 py-3 text-slate-500 font-bold">Cancelar</button>
              <button type="submit" className="px-8 py-3 bg-indigo-600 text-white font-black rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-900/10">
                <Save className="w-5 h-5" /> Salvar Turma
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input 
          type="text" 
          placeholder="Buscar turma por nome ou unidade escolar..."
          className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map(cls => (
          <div key={cls.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-indigo-200 hover:shadow-md transition-all group">
            <div className="flex justify-between items-start mb-6">
              <div className="bg-indigo-50 p-3 rounded-2xl text-indigo-600">
                <Users className="w-6 h-6" />
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handleEdit(cls)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><Edit3 className="w-4 h-4"/></button>
                <button onClick={() => handleDelete(cls.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4"/></button>
              </div>
            </div>
            
            <h3 className="text-xl font-black text-slate-800 mb-4">{cls.name}</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <Building2 className="w-3.5 h-3.5" /> Escola
                </div>
                <p className="text-sm font-bold text-slate-700 truncate">{schools.find(s => s.id === cls.schoolId)?.name || 'N/A'}</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <BookOpen className="w-3.5 h-3.5" /> Série
                </div>
                <p className="text-sm font-bold text-slate-700">{cls.grade}</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <Clock className="w-3.5 h-3.5" /> Turno
                </div>
                <p className="text-sm font-bold text-slate-700">{cls.shift}</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <Users className="w-3.5 h-3.5" /> Estudantes
                </div>
                <p className="text-sm font-bold text-slate-700">{cls.studentIds.length} Ativos</p>
              </div>
            </div>
          </div>
        ))}
         {filtered.length === 0 && (
             <p className="text-center text-slate-500 font-bold col-span-full py-10">Nenhuma turma encontrada.</p>
         )}
      </div>
    </div>
  );
};

export default ClassManagement;
