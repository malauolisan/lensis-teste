
import React, { useState } from 'react';
import { Descriptor } from '../types';
import { 
  Plus, 
  Search, 
  BookOpen, 
  Trash2, 
  Edit3, 
  Save, 
  X, 
  ChevronRight,
  Bookmark,
  Filter
} from 'lucide-react';

interface DescriptorManagementProps {
  descriptors: Record<string, Descriptor[]>;
  onSave: (discipline: string, descriptor: Descriptor) => void;
  onDelete: (discipline: string, code: string) => void;
}

const DescriptorManagement: React.FC<DescriptorManagementProps> = ({ descriptors, onSave, onDelete }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilterDiscipline, setSelectedFilterDiscipline] = useState<string>('Todas');

  // Form State
  const [newDiscipline, setNewDiscipline] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const disciplines = ['Todas', ...Object.keys(descriptors)];
  const allDisciplinesForSelect = ['Matemática', 'Português', 'Física', 'Química', 'Biologia', 'História', 'Geografia', 'Ciências', 'Inglês', 'Artes', 'Educação Física'];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDiscipline || !newCode || !newTitle || !newDescription) {
      alert('Preencha todos os campos do descritor.');
      return;
    }

    onSave(newDiscipline, {
      code: newCode,
      title: newTitle,
      description: newDescription
    });

    setIsAdding(false);
    setNewCode('');
    setNewTitle('');
    setNewDescription('');
  };

  // Fixed Object.entries typing to prevent 'unknown' inference for items on line 57
  const filteredData = (Object.entries(descriptors) as [string, Descriptor[]][]).flatMap(([discipline, items]) => 
    items.map(item => ({ ...item, discipline }))
  ).filter(item => {
    const matchesSearch = 
      item.code.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDiscipline = selectedFilterDiscipline === 'Todas' || item.discipline === selectedFilterDiscipline;
    return matchesSearch && matchesDiscipline;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-slate-800">Diretrizes Curriculares</h2>
          <p className="text-slate-500 text-sm">Gerencie os descritores MEC/BNCC que orientam as avaliações.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-900/10 transition-all"
        >
          <Plus className="w-5 h-5" /> Novo Descritor
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Pesquisar por código, título ou descrição..."
            className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3 bg-white border border-slate-200 p-2 rounded-2xl shadow-sm">
          <Filter className="w-5 h-5 text-slate-400 ml-2" />
          <select 
            className="bg-transparent font-bold text-slate-600 outline-none pr-4"
            value={selectedFilterDiscipline}
            onChange={(e) => setSelectedFilterDiscipline(e.target.value)}
          >
            {disciplines.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>

      {isAdding && (
        <div className="bg-white p-8 rounded-3xl border-2 border-blue-500 shadow-2xl animate-in zoom-in-95 duration-200">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
              <Bookmark className="text-blue-600" /> Cadastrar Novo Descritor
            </h3>
            <button onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-red-500 transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleAdd} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Disciplina</label>
                <select 
                  className="w-full p-3.5 rounded-xl border border-slate-200 bg-slate-50 font-bold outline-none focus:ring-2 focus:ring-blue-500"
                  value={newDiscipline}
                  onChange={(e) => setNewDiscipline(e.target.value)}
                >
                  <option value="">Selecione...</option>
                  {allDisciplinesForSelect.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Código (MEC/BNCC)</label>
                <input 
                  type="text" 
                  placeholder="Ex: EM13MAT301"
                  className="w-full p-3.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 font-mono font-bold"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Título do Descritor</label>
                <input 
                  type="text" 
                  placeholder="Ex: Funções e Relações"
                  className="w-full p-3.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Descrição da Habilidade</label>
              <textarea 
                placeholder="Descreva detalhadamente a habilidade ou competência..."
                className="w-full h-32 p-4 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 resize-none font-medium leading-relaxed"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button 
                type="button" 
                onClick={() => setIsAdding(false)}
                className="px-6 py-3 text-slate-500 font-bold hover:bg-slate-100 rounded-xl transition-all"
              >
                Cancelar
              </button>
              <button 
                type="submit"
                className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl shadow-lg shadow-emerald-900/20 transition-all flex items-center gap-2"
              >
                <Save className="w-5 h-5" /> Salvar Descritor
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredData.map((item, idx) => (
          <div key={`${item.discipline}-${item.code}`} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-blue-200 hover:shadow-md transition-all group flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-[10px] font-black uppercase tracking-tighter border border-indigo-100">
                    {item.discipline}
                  </span>
                  <span className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg text-[10px] font-black uppercase tracking-tighter border border-blue-100">
                    {item.code}
                  </span>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="p-2 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-blue-50">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => onDelete(item.discipline, item.code)}
                    className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="font-black text-slate-800 text-lg leading-tight">{item.title}</h4>
                <p className="text-slate-500 text-sm leading-relaxed line-clamp-2 font-medium">
                  {item.description}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-400">
                <BookOpen className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Base Nacional Comum</span>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-300 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        ))}

        {filteredData.length === 0 && (
          <div className="col-span-full py-24 text-center bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
              <Search className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-slate-400 font-bold">Nenhum descritor encontrado para os filtros aplicados.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DescriptorManagement;
