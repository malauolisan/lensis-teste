
import React, { useState } from 'react';
import { Question } from '../types';
import { X, Download, FileSpreadsheet, Settings2, CheckCircle2, FileJson } from 'lucide-react';

interface ExportQuestionsModalProps {
  questions: Question[];
  onClose: () => void;
}

const ExportQuestionsModal: React.FC<ExportQuestionsModalProps> = ({ questions, onClose }) => {
  const [delimiter, setDelimiter] = useState<string>(';');
  const [includeParams, setIncludeParams] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = () => {
    setIsExporting(true);
    
    // Header
    const headers = [
      'codigo', 'enunciado', 'disciplina', 'descritor', 'dificuldade', 
      'alternativa_a', 'alternativa_b', 'alternativa_c', 'alternativa_d', 'alternativa_e', 
      'resposta_correta', 'tags'
    ];
    
    if (includeParams) {
      headers.push('param_a', 'param_b', 'param_c');
    }

    const rows = questions.map(q => {
      const row = [
        q.code,
        `"${q.text.replace(/"/g, '""')}"`, // Escape quotes
        q.subject,
        q.descriptor,
        q.difficulty,
        ...q.options.map(opt => `"${opt.replace(/"/g, '""')}"`),
        // Fill empty options if less than 5
        ...Array(5 - q.options.length).fill(''),
        q.correctAnswer.toString(),
        `"${q.tags.join('|')}"`
      ];

      if (includeParams) {
        row.push(q.parameters.a.toString(), q.parameters.b.toString(), q.parameters.c.toString());
      }

      return row.join(delimiter);
    });

    const csvContent = [headers.join(delimiter), ...rows].join('\n');
    
    // Add BOM for Excel compatibility with UTF-8
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `export_lensis_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => {
      setIsExporting(false);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 bg-[#2C1A1A]/90 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
      <div className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl animate-in zoom-in-95 duration-300 overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="bg-[#B31B21] p-3 rounded-2xl shadow-lg">
               <Download className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-black text-[#2C1A1A] tracking-tighter uppercase italic">Exportar Dados</h3>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-0.5">Configurações de Saída</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-10 space-y-8">
          <div className="space-y-6">
            <div className="flex items-center gap-3 text-slate-400">
               <Settings2 className="w-4 h-4" />
               <span className="text-[10px] font-black uppercase tracking-[0.2em]">Definições de Formato</span>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-500 uppercase">Separador (Delimitador)</label>
                <select 
                  className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 font-black text-slate-700 outline-none focus:ring-2 focus:ring-[#B31B21]"
                  value={delimiter}
                  onChange={(e) => setDelimiter(e.target.value)}
                >
                  <option value=";">Ponto e Vírgula ( ; )</option>
                  <option value=",">Vírgula ( , )</option>
                  <option value="	">Tabulação (TSV)</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-500 uppercase">Codificação</label>
                <div className="w-full p-4 rounded-2xl border border-slate-100 bg-slate-100/50 font-black text-slate-400 text-sm flex items-center gap-2">
                   <CheckCircle2 className="w-4 h-4 text-emerald-500" /> UTF-8 with BOM
                </div>
              </div>
            </div>

            <div className="space-y-4">
               <label className="flex items-center gap-3 cursor-pointer group">
                  <div className={`w-12 h-6 rounded-full transition-all relative ${includeParams ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                    <input 
                      type="checkbox" 
                      className="hidden" 
                      checked={includeParams} 
                      onChange={() => setIncludeParams(!includeParams)} 
                    />
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${includeParams ? 'left-7' : 'left-1'}`}></div>
                  </div>
                  <span className="text-sm font-black text-slate-600 uppercase tracking-tight">Incluir Parâmetros TRI (a, b, c)</span>
               </label>
            </div>
          </div>

          <div className="bg-blue-50 p-6 rounded-[2rem] border border-blue-100 flex items-center gap-6">
             <div className="bg-white p-4 rounded-2xl shadow-sm">
                <FileSpreadsheet className="w-8 h-8 text-blue-600" />
             </div>
             <div>
                <p className="text-sm font-black text-blue-900 uppercase">Resumo da Exportação</p>
                <p className="text-xs text-blue-700 font-bold mt-1">
                   {questions.length} questões serão convertidas para o formato Lensis CSV compatível com Excel e Google Sheets.
                </p>
             </div>
          </div>
        </div>

        <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end gap-4">
          <button 
            onClick={onClose}
            className="px-8 py-4 text-slate-400 font-black uppercase text-xs tracking-widest"
          >
            Cancelar
          </button>
          <button 
            onClick={handleExport}
            disabled={isExporting}
            className="px-12 py-4 bg-[#2C1A1A] text-white font-black rounded-2xl shadow-xl hover:bg-[#B31B21] transition-all flex items-center gap-3 disabled:opacity-50"
          >
            {isExporting ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <FileSpreadsheet className="w-5 h-5" />
            )}
            Gerar Arquivo
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExportQuestionsModal;
