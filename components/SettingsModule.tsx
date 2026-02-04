
import React, { useState } from 'react';
import { User } from '../types';
import { KeyRound, ShieldCheck, Save, AlertCircle, CheckCircle } from 'lucide-react';

interface SettingsModuleProps {
  user: User;
  onPasswordChange: (newPassword: string) => void;
}

const SettingsModule: React.FC<SettingsModuleProps> = ({ user, onPasswordChange }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (currentPassword !== user.password) {
      setError('A senha atual está incorreta.');
      return;
    }

    if (newPassword.length < 3) {
      setError('A nova senha deve ter pelo menos 3 caracteres.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('A nova senha e a confirmação não correspondem.');
      return;
    }

    onPasswordChange(newPassword);
    setSuccess('Senha alterada com sucesso!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
            <div className="bg-[#B31B21] p-3 rounded-2xl shadow-lg shadow-red-900/10 text-white">
              <KeyRound className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black text-[#2C1A1A] tracking-tighter uppercase italic">Segurança da Conta</h2>
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Senha Atual</label>
            <input 
              type="password"
              className="w-full p-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-[#B31B21] outline-none font-bold"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Nova Senha</label>
              <input 
                type="password"
                className="w-full p-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-[#B31B21] outline-none font-bold"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Confirmar Nova Senha</label>
              <input 
                type="password"
                className="w-full p-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-[#B31B21] outline-none font-bold"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 rounded-xl text-red-600 font-bold text-sm flex items-center gap-3">
              <AlertCircle className="w-5 h-5"/> {error}
            </div>
          )}

          {success && (
            <div className="p-4 bg-emerald-50 rounded-xl text-emerald-600 font-bold text-sm flex items-center gap-3">
              <CheckCircle className="w-5 h-5"/> {success}
            </div>
          )}
          
          <div className="flex justify-end pt-6 border-t border-slate-100">
            <button 
              type="submit"
              className="px-10 py-4 bg-[#2C1A1A] text-white font-black rounded-2xl shadow-xl hover:bg-[#B31B21] transition-all flex items-center gap-3 italic uppercase tracking-widest"
            >
              <Save className="w-5 h-5" /> Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsModule;
