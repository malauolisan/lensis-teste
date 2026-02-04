
import React, { useState } from 'react';
import { School } from '../types';
import { Plus, Search, Building2, Trash2, Edit3, X, Save, MapPin } from 'lucide-react';

interface SchoolManagementProps {
  schools: School[];
  onSave: (school: School) => void;
  onDelete: (id: string) => void;
}

const SchoolManagement: React.FC<SchoolManagementProps> = ({ schools, onSave, onDelete }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [city, setCity] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !city) return;

    onSave({
      id: editingId || Math.random().toString(36).substr(2, 9),
      name,
      city
    });

    resetForm();
  };

  const resetForm = () => {
    setIsAdding(false);
    setEditingId(null);
    setName('');
    setCity('');
  };

  const handleEdit = (school: School) => {
    setEditingId(school.id);
    setName(school.name);
    setCity(school.city);
    setIsAdding(true);
  };

  const filtered = schools.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-800">Rede de Escolas</h2>
          <p className="text-slate-500">Administre as unidades integradas ao sistema TRI.</p>
        </div>
        {!isAdding && (
          <button 
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg transition-all"
          >
            <Plus className="w-5 h-5" /> Adicionar Unidade
          </button>
        )}
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-3xl border-2 border-blue-500 shadow-xl animate-in zoom-in-95">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Building2 className="text-blue-600" /> {editingId ? 'Editar Unidade' : 'Nova Unidade Escolar'}
            </h3>
            <button onClick={resetForm} className="text-slate-400 hover:text-red-500"><X /></button>
          </div>
          <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-500 uppercase">Nome da Escola</label>
              <input 
                className="w-full p-3.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                value={name} onChange={e => setName(e.target.value)} placeholder="Ex: Colégio Objetivo"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-500 uppercase">Cidade / Município</label>
              <input 
                className="w-full p-3.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                value={city} onChange={e => setCity(e.target.value)} placeholder="Ex: São Paulo"
              />
            </div>
            <div className="md:col-span-2 flex justify-end gap-3 pt-4 border-t">
              <button type="button" onClick={resetForm} className="px-6 py-3 text-slate-500 font-bold">Cancelar</button>
              <button type="submit" className="px-8 py-3 bg-emerald-600 text-white font-black rounded-xl flex items-center gap-2">
                <Save className="w-5 h-5" /> Salvar Unidade
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input 
          type="text" 
          placeholder="Buscar escola por nome ou cidade..."
          className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(school => (
          <div key={school.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">
            <div className="flex justify-between items-start mb-4">
              <div className="bg-blue-50 p-3 rounded-2xl text-blue-600">
                <Building2 className="w-6 h-6" />
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handleEdit(school)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><Edit3 className="w-4 h-4"/></button>
                <button onClick={() => onDelete(school.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4"/></button>
              </div>
            </div>
            <h3 className="text-lg font-black text-slate-800 leading-tight">{school.name}</h3>
            <div className="mt-4 flex items-center gap-2 text-slate-500 text-sm">
              <MapPin className="w-4 h-4" /> {school.city}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SchoolManagement;
