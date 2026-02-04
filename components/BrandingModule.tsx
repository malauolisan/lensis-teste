
import React, { useState, useRef } from 'react';
import { User, School } from '../types';
import { Building2, UploadCloud, Image, CheckCircle, AlertCircle } from 'lucide-react';

interface BrandingModuleProps {
  user: User;
  schools: School[];
  onUpdateSchool: (school: School) => void;
}

const BrandingModule: React.FC<BrandingModuleProps> = ({ user, schools, onUpdateSchool }) => {
  const directorSchool = schools.find(s => s.id === user.schoolId);
  const [logoPreview, setLogoPreview] = useState<string | null>(directorSchool?.logoUrl || null);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!directorSchool) {
    return (
      <div className="text-center p-10 bg-white rounded-2xl">
        <h2 className="text-xl font-bold">Escola não encontrada</h2>
        <p>O seu usuário não está vinculado a uma unidade escolar específica.</p>
      </div>
    );
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        setMessage({ type: 'error', text: 'O arquivo é muito grande. O limite é de 2MB.' });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveLogo = () => {
    if (logoPreview) {
      const updatedSchool = { ...directorSchool, logoUrl: logoPreview };
      onUpdateSchool(updatedSchool);
      setMessage({ type: 'success', text: 'Logomarca atualizada com sucesso!' });
    } else {
      const updatedSchool = { ...directorSchool, logoUrl: undefined };
      onUpdateSchool(updatedSchool);
      setLogoPreview(null);
      setMessage({ type: 'success', text: 'Logomarca removida com sucesso!' });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
        <div className="space-y-8">
          <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
            <div className="bg-[#B31B21] p-3 rounded-2xl shadow-lg shadow-red-900/10 text-white">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-[#2C1A1A] tracking-tighter uppercase italic">Identidade da Escola</h2>
              <p className="font-bold text-slate-500">{directorSchool.name}</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Logomarca da Unidade</label>
            <div className="p-6 border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col md:flex-row items-center gap-8">
              <div className="w-48 h-48 bg-slate-50 rounded-3xl flex items-center justify-center border border-slate-100 shrink-0">
                {logoPreview ? (
                  <img src={logoPreview} alt="Pré-visualização da logo" className="max-w-full max-h-full object-contain p-4" />
                ) : (
                  <Image className="w-16 h-16 text-slate-300" />
                )}
              </div>
              <div className="space-y-4 text-center md:text-left">
                <h3 className="text-lg font-black text-slate-800">Atualize sua Identidade Visual</h3>
                <p className="text-sm text-slate-500 font-medium">
                  Use arquivos PNG ou JPG de até 2MB. A imagem será aplicada em provas e relatórios gerados por professores desta unidade.
                </p>
                <div className="flex gap-2 justify-center md:justify-start">
                  <input 
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/png, image/jpeg"
                    onChange={handleFileChange}
                  />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="px-8 py-3 bg-[#2C1A1A] text-white font-black rounded-xl hover:bg-[#B31B21] transition-all flex items-center gap-2 mx-auto md:mx-0"
                  >
                    <UploadCloud className="w-5 h-5" /> Selecionar Imagem
                  </button>
                   {logoPreview && (
                    <button 
                      onClick={() => { setLogoPreview(null); setMessage(null); }}
                      className="px-4 py-3 bg-red-100 text-red-600 font-black rounded-xl hover:bg-red-200 transition-all"
                    >
                      Remover
                    </button>
                   )}
                </div>
              </div>
            </div>
          </div>

          {message && (
            <div className={`p-4 rounded-xl font-bold text-sm flex items-center gap-3 ${
              message.type === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
            }`}>
              {message.type === 'success' ? <CheckCircle className="w-5 h-5"/> : <AlertCircle className="w-5 h-5"/>}
              {message.text}
            </div>
          )}
          
          <div className="flex justify-end pt-6 border-t border-slate-100">
            <button 
              onClick={handleSaveLogo}
              className="px-10 py-4 bg-emerald-600 text-white font-black rounded-2xl shadow-xl hover:bg-emerald-700 transition-all flex items-center gap-3 uppercase tracking-widest text-sm"
            >
              Salvar Alterações
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BrandingModule;
