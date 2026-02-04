
import React, { useState, useRef } from 'react';
import { Question, QuestionDifficulty, User } from '../types';
import { X, Upload, FileText, AlertCircle, CheckCircle2, Download, Table } from 'lucide-react';

interface ImportQuestionsModalProps {
  user: User;
  onImport: (questions: Question[]) => void;
  onClose: () => void;
}

const ImportQuestionsModal: React.FC<ImportQuestionsModalProps> = ({ user, onImport, onClose }) => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFile = (selectedFile: File) => {
    if (selectedFile.type !== "text/csv" && !selectedFile.name.endsWith('.csv')) {
      setError("Por favor, selecione um arquivo CSV válido.");
      return;
    }
    setFile(selectedFile);
    parseCSV(selectedFile);
  };

  const parseCSV = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split(/\r?\n/);
        const headers = lines[0].split(/[;,]/).map(h => h.trim().toLowerCase());
        
        const results = lines.slice(1).filter(line => line.trim() !== "").map(line => {
          const values = line.split(/[;,]/).map(v => v.trim());
          const obj: any = {};
          headers.forEach((header, i) => {
            obj[header] = values[i];
          });
          return obj;
        });

        setPreviewData(results);
        setError(null);
      } catch (err) {
        setError("Erro ao ler o arquivo. Verifique o formato.");
      }
    };
    reader.readAsText(file);
  };

  const confirmImport = () => {
    const formattedQuestions: Question[] = previewData.map((row, idx) => {
      const diff = (row.dificuldade || 'Médio') as QuestionDifficulty;
      
      return {
        id: `imp-${Date.now()}-${idx}`,
        code: row.codigo || `IMP-${Math.floor(Math.random() * 10000)}`,
        text: row.enunciado || "Sem enunciado",
        subject: row.disciplina || "Geral",
        descriptor: row.descritor || "N/A",
        difficulty: ['Fácil', 'Médio', 'Difícil'].includes(diff) ? diff : 'Médio',
        options: [
          row.alternativa_a || "",
          row.alternativa_b || "",
          row.alternativa_c || "",
          row.alternativa_d || "",
          row.alternativa_e || ""
        ].filter(opt => opt !== ""),
        correctAnswer: parseInt(row.resposta_correta) || 0,
        author: user.name,
        tags: row.tags ? row.tags.split('|').map((t: string) => t.trim()) : [],
        createdAt: new Date().toISOString(),
        parameters: {
          a: diff === 'Difícil' ? 2.0 : diff === 'Médio' ? 1.2 : 0.8,
          b: diff === 'Difícil' ? 1.5 : diff === 'Médio' ? 0.0 : -1.5,
          c: 0.2
        }
      };
    });

    onImport(formattedQuestions);
  };

  const downloadTemplate = () => {
    const csvContent = "codigo;enunciado;disciplina;descritor;dificuldade;alternativa_a;alternativa_b;alternativa_c;alternativa_d;alternativa_e;resposta_correta;tags\n" +
                       "MAT-001;Quanto é 2+2?;Matemática;D1;Fácil;2;3;4;5;6;2;Soma|Básico";
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "modelo_importacao_lensis.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 bg-[#2C1A1A]/90 backdrop-blur-sm z-[100] flex items-center justify-center p-6 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300">
        
        <div className="p-10 border-b border-slate-100 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="bg-[#B31B21] p-3 rounded-2xl shadow-lg">
               <Upload className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-[#2C1A1A] tracking-tighter uppercase italic">Importação em Massa</h3>
              <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-0.5">Módulo de Carga via CSV</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
            <X className="w-8 h-8" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-10 space-y-8">
          {!file ? (
            <div className="space-y-6">
              <div 
                className={`border-4 border-dashed rounded-[2.5rem] p-16 text-center transition-all ${
                  dragActive ? 'border-[#B31B21] bg-red-50' : 'border-slate-100 hover:border-slate-200 bg-slate-50/50'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <div className="w-20 h-20 bg-white rounded-3xl shadow-md flex items-center justify-center mx-auto mb-6">
                  <FileText className="w-10 h-10 text-slate-300" />
                </div>
                <h4 className="text-xl font-black text-slate-800">Arraste seu CSV aqui</h4>
                <p className="text-slate-500 font-medium mt-2">ou clique para selecionar do computador</p>
                <input 
                  type="file" 
                  ref={fileInputRef}
                  className="hidden" 
                  accept=".csv"
                  onChange={(e) => e.target.files && handleFile(e.target.files[0])}
                />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-8 px-8 py-3 bg-[#2C1A1A] text-white font-black rounded-xl hover:bg-[#B31B21] transition-all"
                >
                  Selecionar Arquivo
                </button>
              </div>

              <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 flex items-start gap-4">
                 <AlertCircle className="w-6 h-6 text-amber-600 shrink-0" />
                 <div className="space-y-2">
                    <p className="text-sm font-black text-amber-800 uppercase tracking-tight">Instruções de Formatação</p>
                    <p className="text-xs text-amber-700 leading-relaxed font-bold">
                      Certifique-se de que o arquivo utiliza ";" ou "," como separador. 
                      A coluna de resposta correta deve conter o índice (0 para A, 1 para B, etc). 
                      Tags devem ser separadas por "|".
                    </p>
                    <button 
                      onClick={downloadTemplate}
                      className="text-xs font-black text-[#B31B21] flex items-center gap-1 hover:underline pt-2"
                    >
                      <Download className="w-3 h-3" /> Baixar Modelo CSV
                    </button>
                 </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in duration-500">
               <div className="flex items-center justify-between bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span className="font-black text-emerald-800 text-sm uppercase">{file.name} carregado com sucesso</span>
                  </div>
                  <button onClick={() => setFile(null)} className="text-emerald-700 text-xs font-black hover:underline uppercase">Trocar Arquivo</button>
               </div>

               <div className="border border-slate-100 rounded-2xl overflow-hidden">
                  <div className="bg-slate-50 p-4 border-b border-slate-100 flex items-center gap-2">
                     <Table className="w-4 h-4 text-slate-400" />
                     <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Prévia dos Dados ({previewData.length} itens encontrados)</span>
                  </div>
                  <div className="overflow-x-auto max-h-[300px]">
                    <table className="w-full text-left text-xs">
                      <thead className="sticky top-0 bg-white shadow-sm">
                        <tr>
                          <th className="p-4 font-black text-slate-400 uppercase">Enunciado</th>
                          <th className="p-4 font-black text-slate-400 uppercase">Disciplina</th>
                          <th className="p-4 font-black text-slate-400 uppercase">Dificuldade</th>
                          <th className="p-4 font-black text-slate-400 uppercase">Gabarito</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {previewData.slice(0, 10).map((row, i) => (
                          <tr key={i}>
                            <td className="p-4 font-bold text-slate-700 truncate max-w-xs">{row.enunciado}</td>
                            <td className="p-4 font-black text-blue-600">{row.disciplina}</td>
                            <td className="p-4 font-black text-[#F39200]">{row.dificuldade}</td>
                            <td className="p-4 font-black text-slate-800">Índice {row.resposta_correta}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {previewData.length > 10 && (
                    <div className="p-3 bg-slate-50 text-center text-[10px] font-black text-slate-400 uppercase">
                      ...e mais {previewData.length - 10} questões
                    </div>
                  )}
               </div>

               {error && (
                 <div className="bg-red-50 p-4 rounded-xl border border-red-100 text-red-600 text-sm font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" /> {error}
                 </div>
               )}
            </div>
          )}
        </div>

        <div className="p-10 bg-slate-50 border-t border-slate-100 flex justify-end gap-4">
          <button 
            onClick={onClose}
            className="px-8 py-4 text-slate-400 font-black uppercase text-xs tracking-widest"
          >
            Cancelar
          </button>
          <button 
            onClick={confirmImport}
            disabled={!file || previewData.length === 0}
            className="px-12 py-4 bg-[#B31B21] text-white font-black rounded-2xl shadow-xl hover:scale-105 transition-all disabled:opacity-30 disabled:hover:scale-100 flex items-center gap-3"
          >
            <CheckCircle2 className="w-5 h-5" /> Confirmar Importação
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImportQuestionsModal;
