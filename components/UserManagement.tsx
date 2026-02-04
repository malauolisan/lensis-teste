
import React, { useState } from 'react';
import { User, UserRole, School, Class, GradeLevel, Shift } from '../types';
import { GRADE_LEVELS, SHIFTS } from '../constants';
import { Plus, Search, User as UserIcon, Trash2, X, Save, GraduationCap, Briefcase, Building2, Hash, Mail, ShieldCheck, Bookmark, Users } from 'lucide-react';

interface UserManagementProps {
  users: User[];
  schools: School[];
  classes: Class[];
  onSave: (user: User) => void;
  onDelete: (id: string) => void;
}

const UserManagement: React.FC<UserManagementProps> = ({ users, schools, classes, onSave, onDelete }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeRoleFilter, setActiveRoleFilter] = useState<UserRole | 'ALL'>('ALL');

  // Form State
  const [name, setName] = useState('');
  const [registration, setRegistration] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.STUDENT);
  const [schoolId, setSchoolId] = useState('');
  const [classId, setClassId] = useState('');
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>(GRADE_LEVELS[0]);
  const [shift, setShift] = useState<Shift>(SHIFTS[0]);
  
  // Teacher Multi-select fields
  const [selectedSchools, setSelectedSchools] = useState<string[]>([]);
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  const [selectedGrades, setSelectedGrades] = useState<GradeLevel[]>([]);
  const [selectedShifts, setSelectedShifts] = useState<Shift[]>([]);
  const [disciplines, setDisciplines] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !registration || !email) {
      alert('Campos obrigatórios: Nome, Matrícula e Email.');
      return;
    }

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      registration,
      name,
      email,
      role,
      password: '123',
      // Lógica por papel
      ...(role === UserRole.STUDENT && { schoolId, classId, gradeLevel, shift }),
      ...(role === UserRole.DIRECTOR && { schoolId }),
      ...(role === UserRole.TEACHER && { 
        schoolIds: selectedSchools, 
        classIds: selectedClasses, 
        gradeLevels: selectedGrades,
        shifts: selectedShifts,
        disciplines: disciplines.split(',').map(d => d.trim()).filter(d => d)
      }),
    };

    onSave(newUser);
    resetForm();
  };

  const resetForm = () => {
    setIsAdding(false);
    setName('');
    setRegistration('');
    setEmail('');
    setRole(UserRole.STUDENT);
    setSchoolId('');
    setClassId('');
    setSelectedSchools([]);
    setSelectedClasses([]);
    setSelectedGrades([]);
    setSelectedShifts([]);
    setDisciplines('');
  };

  const filtered = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         u.registration.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = activeRoleFilter === 'ALL' || u.role === activeRoleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-black text-[#2C1A1A] tracking-tighter uppercase italic">Comunidade Lensis</h2>
          <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">Gestão de Vínculos e Matrículas</p>
        </div>
        {!isAdding && (
          <button 
            onClick={() => setIsAdding(true)} 
            className="px-8 py-4 bg-[#B31B21] text-white font-black rounded-2xl shadow-xl shadow-red-900/20 flex items-center gap-3 hover:scale-105 transition-transform"
          >
            <Plus className="w-6 h-6" /> Novo Registro
          </button>
        )}
      </div>

      {isAdding && (
        <div className="bg-white p-10 rounded-[3rem] border-2 border-[#B31B21]/20 shadow-2xl space-y-8 animate-in zoom-in-95">
          <div className="flex justify-between items-center pb-6 border-b border-slate-100">
            <div className="flex items-center gap-4">
               <div className="bg-[#B31B21] p-3 rounded-xl"><UserIcon className="w-6 h-6 text-white" /></div>
               <h3 className="text-2xl font-black text-[#2C1A1A] italic">Perfil Institucional</h3>
            </div>
            <button onClick={resetForm} className="p-2 text-slate-300 hover:text-red-500"><X /></button>
          </div>

          <form onSubmit={handleSave} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                   <Hash className="w-3 h-3" /> Matrícula
                </label>
                <input className="w-full p-4 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-[#B31B21] font-black text-slate-700 bg-slate-50" value={registration} onChange={e => setRegistration(e.target.value)} placeholder="Ex: ALU-2024-X" />
              </div>
              <div className="space-y-2 lg:col-span-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nome Completo</label>
                <input className="w-full p-4 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-[#B31B21] font-black" value={name} onChange={e => setName(e.target.value)} placeholder="Ex: João da Silva" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Papel no Sistema</label>
                <select className="w-full p-4 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-[#B31B21] font-black bg-white" value={role} onChange={e => setRole(e.target.value as UserRole)}>
                  <option value={UserRole.STUDENT}>Estudante</option>
                  <option value={UserRole.TEACHER}>Professor</option>
                  <option value={UserRole.DIRECTOR}>Diretor Escolar</option>
                  <option value={UserRole.SYSTEM_DIRECTOR}>Administração da Rede</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                   <Mail className="w-3 h-3" /> Email Institucional
                </label>
                <input className="w-full p-4 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-[#B31B21] font-black" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="nome@escola.com.br" />
            </div>

            {/* SEÇÃO DINÂMICA: ESTUDANTE E DIRETOR */}
            {(role === UserRole.STUDENT || role === UserRole.DIRECTOR) && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-8 bg-slate-50 rounded-[2rem] border border-slate-100">
                <div className="space-y-2 lg:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Unidade Escolar</label>
                  <select className="w-full p-4 rounded-2xl border border-slate-200 font-bold bg-white" value={schoolId} onChange={e => setSchoolId(e.target.value)}>
                    <option value="">Selecione a Escola...</option>
                    {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                {role === UserRole.STUDENT && (
                  <>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Série/Ano</label>
                      <select className="w-full p-4 rounded-2xl border border-slate-200 font-bold bg-white" value={gradeLevel} onChange={e => setGradeLevel(e.target.value as GradeLevel)}>
                        {GRADE_LEVELS.map(g => <option key={g} value={g}>{g}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Turma</label>
                      <select className="w-full p-4 rounded-2xl border border-slate-200 font-bold bg-white" value={classId} onChange={e => setClassId(e.target.value)}>
                        <option value="">Vincular Turma...</option>
                        {classes.filter(c => c.schoolId === schoolId).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* SEÇÃO DINÂMICA: PROFESSOR (MULTI-VÍNCULO) */}
            {role === UserRole.TEACHER && (
              <div className="space-y-6 p-8 bg-[#2C1A1A]/5 rounded-[2rem] border border-[#2C1A1A]/10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Disciplinas (Separadas por vírgula)</label>
                    <input className="w-full p-4 rounded-2xl border border-slate-200 font-bold" value={disciplines} onChange={e => setDisciplines(e.target.value)} placeholder="Ex: Matemática, Física" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Escolas Vinculadas</label>
                    <div className="flex flex-wrap gap-2 p-3 bg-white rounded-2xl border border-slate-200">
                      {schools.map(s => (
                        <label key={s.id} className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg cursor-pointer hover:bg-[#B31B21]/10">
                          <input type="checkbox" checked={selectedSchools.includes(s.id)} onChange={e => {
                            if (e.target.checked) setSelectedSchools([...selectedSchools, s.id]);
                            else setSelectedSchools(selectedSchools.filter(id => id !== s.id));
                          }} className="rounded text-[#B31B21]" />
                          <span className="text-xs font-bold text-slate-700">{s.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Turmas Atribuídas</label>
                      <div className="flex flex-wrap gap-2 p-3 bg-white rounded-2xl border border-slate-200 h-32 overflow-y-auto">
                        {classes.filter(c => selectedSchools.includes(c.schoolId)).map(c => (
                          <label key={c.id} className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg cursor-pointer">
                            <input type="checkbox" checked={selectedClasses.includes(c.id)} onChange={e => {
                              if (e.target.checked) setSelectedClasses([...selectedClasses, c.id]);
                              else setSelectedClasses(selectedClasses.filter(id => id !== c.id));
                            }} className="rounded text-[#B31B21]" />
                            <span className="text-xs font-bold text-slate-700">{c.name} ({schools.find(s=>s.id===c.schoolId)?.name})</span>
                          </label>
                        ))}
                      </div>
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Turnos de Atuação</label>
                      <div className="flex flex-wrap gap-2 p-3 bg-white rounded-2xl border border-slate-200">
                        {SHIFTS.map(s => (
                          <label key={s} className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg cursor-pointer">
                            <input type="checkbox" checked={selectedShifts.includes(s)} onChange={e => {
                              if (e.target.checked) setSelectedShifts([...selectedShifts, s]);
                              else setSelectedShifts(selectedShifts.filter(id => id !== s));
                            }} className="rounded text-[#B31B21]" />
                            <span className="text-xs font-bold text-slate-700">{s}</span>
                          </label>
                        ))}
                      </div>
                   </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-4 pt-6">
              <button type="button" onClick={resetForm} className="px-8 py-4 text-slate-500 font-black uppercase text-xs tracking-widest">Descartar</button>
              <button type="submit" className="px-12 py-4 bg-[#2C1A1A] text-white font-black rounded-2xl shadow-xl hover:bg-[#B31B21] transition-all flex items-center gap-3">
                 <Save className="w-5 h-5" /> Confirmar Cadastro
              </button>
            </div>
          </form>
        </div>
      )}

      {/* FILTROS E TABELA */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-3">
          {[
            { id: 'ALL', label: 'Todos', icon: Users },
            { id: UserRole.STUDENT, label: 'Alunos', icon: GraduationCap },
            { id: UserRole.TEACHER, label: 'Professores', icon: Bookmark },
            { id: UserRole.DIRECTOR, label: 'Diretoria', icon: Building2 },
            { id: UserRole.SYSTEM_DIRECTOR, label: 'Gestão Rede', icon: ShieldCheck },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setActiveRoleFilter(f.id as any)}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest border-2 transition-all ${
                activeRoleFilter === f.id 
                  ? 'bg-[#2C1A1A] text-white border-[#2C1A1A] shadow-lg' 
                  : 'bg-white text-slate-400 border-slate-100'
              }`}
            >
              <f.icon className="w-4 h-4" /> {f.label}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
          <div className="p-6 border-b border-slate-50 relative">
            <Search className="absolute left-10 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Pesquisar por Matrícula, Nome ou Email..."
              className="w-full pl-12 pr-6 py-4 bg-slate-50 border-none rounded-2xl font-bold outline-none focus:ring-2 focus:ring-[#B31B21]/10"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Matrícula / Usuário</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Vínculos Principais</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Cargo</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-medium">
                {filtered.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/30 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-black text-slate-400 text-xs">
                          {u.name.charAt(0)}
                        </div>
                        <div>
                           <p className="text-[10px] font-black text-[#B31B21] tracking-widest mb-0.5">{u.registration}</p>
                           <p className="font-black text-[#2C1A1A] leading-none">{u.name}</p>
                           <p className="text-xs text-slate-400 mt-1 font-bold">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="space-y-1">
                        <p className="text-sm font-black text-slate-600">
                          {u.role === UserRole.STUDENT 
                            ? `${classes.find(c => c.id === u.classId)?.name || 'Sem Turma'} • ${u.gradeLevel || '-'}`
                            : u.role === UserRole.TEACHER 
                              ? `${u.disciplines?.join(', ') || 'Disciplinas N/A'}`
                              : schools.find(s => s.id === u.schoolId)?.name || 'Central'}
                        </p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
                          {u.schoolId ? schools.find(s => s.id === u.schoolId)?.name : `${u.schoolIds?.length || 0} Unidades`}
                        </p>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                       <span className={`text-[9px] font-black px-3 py-1.5 rounded-full border uppercase tracking-widest ${
                         u.role === UserRole.STUDENT ? 'bg-amber-50 text-amber-600 border-amber-100' :
                         u.role === UserRole.TEACHER ? 'bg-red-50 text-[#B31B21] border-red-100' :
                         'bg-slate-800 text-white border-slate-800'
                       }`}>
                         {u.role}
                       </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex justify-end gap-2">
                         <button onClick={() => onDelete(u.id)} className="p-2.5 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all">
                           <Trash2 className="w-4 h-4" />
                         </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="p-20 text-center text-slate-400 font-bold uppercase text-xs tracking-widest">
                Nenhum usuário localizado na rede Lensis.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;