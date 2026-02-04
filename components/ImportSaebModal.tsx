
import React, { useState } from 'react';
import { Camera, Upload, X, Loader2, CheckCircle2, AlertCircle, FileSearch, FileText, LayoutList, ChevronRight } from 'lucide-react';
import { parseSaebItemsFromFile } from '../services/geminiService';

interface ImportSaebModalProps {
  onImport: (questions: any[]) => void;
  onClose: () => void;
}

const ImportSaebModal: React.FC<ImportSaebModalProps> = ({ onImport, onClose }) => {
  const [fileData, setFileData] = useState<{ base64: string, mimeType: string, name: string } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedItems, setExtractedItems] = useState<any[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        setFileData({
          base64: base64,
          mimeType: file.type,
          name: file.name
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const processFile = async () => {
    if (!fileData) return;
    setIsProcessing(true);
    setError(null);
    try {
      const items = await parseSaebItemsFromFile(fileData.base64, fileData.mimeType);
      setExtractedItems(items);
      setSelectedIndices(items.map((_: any, i: number) => i)); // Seleciona todos por padrão
    } catch (err) {
      setError("Falha ao analisar o documento. Verifique a qualidade do arquivo.");
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleSelection = (index: number) => {
    setSelectedIndices(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const confirmImport = () => {
    const itemsToImport = extractedItems.filter((_, i) => selectedIndices.includes(i));
    onImport(itemsToImport);
  };

  const isPDF = fileData?.mimeType === 'application/pdf';

  return (
    <div className="fixed inset-0 bg-[#2C1A1A]/95 backdrop-blur-md z-[110] flex items-center justify-center p-6">
      <div className="bg-white w-full max-w-4xl rounded-[3.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
        <div className="p-10 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
          <div className="flex items-center gap-4">
            <div className="bg-[#B31B21] p-3 rounded-2xl shadow-lg">
              <FileSearch className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-[#2C1A1A] tracking-tighter uppercase italic">Importador Lensis em Lote</h3>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-0.5">Extração Multitens de PDF/Imagens</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
            <X className="w-8 h-8" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-10 space-y-8">
          {extractedItems.length === 0 ? (
            !fileData ? (
              <div className="border-4 border-dashed border-slate-100 rounded-[2.5rem] p-16 text-center space-y-6 bg-slate-50/50">
                <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center mx-auto">
                  <Upload className="w-10 h-10 text-slate-300" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-xl font-black text-slate-800">Selecione o Relatório</h4>
                  <p className="text-slate-500 text-sm font-medium">Suba o PDF ou imagem para extrair TODAS as questões de uma vez.</p>
                </div>
                <label className="inline-block px-10 py-4 bg-[#2C1A1A] text-white font-black rounded-2xl cursor-pointer hover:bg-[#B31B21] transition-all shadow-xl">
                  Escolher Arquivo
                  <input type="file" className="hidden" accept=".pdf,image/*" onChange={handleFileChange} />
                </label>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="relative rounded-[2rem] overflow-hidden border-4 border-slate-100 aspect-video bg-slate-900 flex items-center justify-center">
                  {isPDF ? (
                    <div className="text-center text-white">
                      <FileText className="w-16 h-16 text-red-500 mx-auto mb-4" />
                      <p className="font-black italic text-lg">{fileData.name}</p>
                    </div>
                  ) : (
                    <img src={`data:${fileData.mimeType};base64,${fileData.base64}`} className="w-full h-full object-contain" alt="Preview" />
                  )}
                  <button onClick={() => setFileData(null)} className="absolute top-4 right-4 p-2 bg-red-600 text-white rounded-xl shadow-lg"><X className="w-5 h-5"/></button>
                </div>
                {error && <div className="p-4 bg-red-50 text-red-600 rounded-2xl font-bold flex gap-2"><AlertCircle /> {error}</div>}
                <button onClick={processFile} disabled={isProcessing} className="w-full py-6 bg-[#B31B21] text-white font-black rounded-[2rem] shadow-2xl flex items-center justify-center gap-4 text-xl italic uppercase disabled:opacity-50">
                  {isProcessing ? <Loader2 className="animate-spin" /> : <FileSearch />}
                  {isProcessing ? 'Extraindo Itens...' : 'Processar Documento'}
                </button>
              </div>
            )
          ) : (
            <div className="space-y-6">
               <div className="flex items-center justify-between sticky top-0 bg-white z-10 pb-4 border-b border-slate-50">
                  <div className="flex items-center gap-3">
                     <LayoutList className="text-[#B31B21]" />
                     <h4 className="text-xl font-black text-[#2C1A1A] italic">Itens Localizados ({extractedItems.length})</h4>
                  </div>
                  <p className="text-[10px] font-black text-slate-400 uppercase">Selecione os itens para importar</p>
               </div>
               
               <div className="grid grid-cols-1 gap-4">
                  {extractedItems.map((item, idx) => (
                    <div 
                      key={idx} 
                      onClick={() => toggleSelection(idx)}
                      className={`p-6 rounded-[2rem] border-2 cursor-pointer transition-all ${
                        selectedIndices.includes(idx) ? 'border-[#B31B21] bg-red-50/20' : 'border-slate-50 bg-slate-50/30'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs ${
                          selectedIndices.includes(idx) ? 'bg-[#B31B21] text-white' : 'bg-slate-200 text-slate-500'
                        }`}>
                          {idx + 1}
                        </div>
                        <div className="flex-1 space-y-2">
                           <p className="text-slate-800 font-bold line-clamp-2 leading-relaxed italic">{item.text}</p>
                           <div className="flex gap-2">
                              <span className="text-[9px] font-black uppercase tracking-widest text-[#B31B21]">{item.subject || 'Indefinida'}</span>
                              <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">• {item.options?.length || 0} Alternativas</span>
                              {item.scaleScore && <span className="text-[9px] font-black uppercase tracking-widest text-[#F39200]">• Escala {item.scaleScore}</span>}
                           </div>
                        </div>
                        {selectedIndices.includes(idx) && <CheckCircle2 className="text-[#B31B21] w-6 h-6" />}
                      </div>
                    </div>
                  ))}
               </div>
            </div>
          )}
        </div>

        {extractedItems.length > 0 && (
          <div className="p-10 bg-slate-50 border-t border-slate-100 flex justify-between items-center shrink-0">
             <p className="text-sm font-bold text-slate-500">{selectedIndices.length} de {extractedItems.length} selecionados</p>
             <button onClick={confirmImport} className="px-12 py-4 bg-[#2C1A1A] text-white font-black rounded-2xl shadow-xl hover:bg-[#B31B21] transition-all flex items-center gap-3 italic uppercase tracking-widest">
                Importar Selecionados <ChevronRight />
             </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImportSaebModal;
