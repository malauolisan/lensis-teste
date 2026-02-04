
import React from 'react';
import { UserRole, User, School } from '../types';
import { 
  LayoutDashboard, 
  BookOpen, 
  PlusCircle, 
  Users, 
  Settings, 
  LogOut,
  ChevronRight,
  Building2,
  Trophy,
  Bookmark,
  Coins,
  CalendarDays,
  BarChart4,
  Palette
} from 'lucide-react';

interface LayoutProps {
  user: User;
  onLogout: () => void;
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  schools: School[];
}

const Layout: React.FC<LayoutProps> = ({ user, onLogout, children, activeTab, setActiveTab, schools }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Painel Lensis', icon: LayoutDashboard, roles: [UserRole.STUDENT, UserRole.TEACHER, UserRole.DIRECTOR, UserRole.SYSTEM_DIRECTOR] },
    { id: 'planning', label: 'Planejamento', icon: CalendarDays, roles: [UserRole.TEACHER] },
    { id: 'exams', label: 'Avaliações', icon: BookOpen, roles: [UserRole.STUDENT, UserRole.TEACHER] },
    { id: 'results', label: 'Resultados', icon: BarChart4, roles: [UserRole.STUDENT, UserRole.TEACHER, UserRole.DIRECTOR, UserRole.SYSTEM_DIRECTOR] },
    { id: 'create-exam', label: 'Nova Prova', icon: PlusCircle, roles: [UserRole.TEACHER] },
    { id: 'questions', label: 'Banco de Itens', icon: Trophy, roles: [UserRole.TEACHER] },
    { id: 'branding', label: 'Personalização', icon: Palette, roles: [UserRole.DIRECTOR] },
    { id: 'descriptors', label: 'Diretrizes', icon: Bookmark, roles: [UserRole.DIRECTOR, UserRole.SYSTEM_DIRECTOR] },
    { id: 'users', label: 'Pessoas', icon: Users, roles: [UserRole.DIRECTOR, UserRole.SYSTEM_DIRECTOR] },
    { id: 'classes', label: 'Turmas', icon: Users, roles: [UserRole.DIRECTOR, UserRole.SYSTEM_DIRECTOR] },
    { id: 'schools', label: 'Instituições', icon: Building2, roles: [UserRole.SYSTEM_DIRECTOR] },
    { id: 'billing', label: 'Financeiro IA', icon: Coins, roles: [UserRole.SYSTEM_DIRECTOR] },
    { id: 'settings', label: 'Configurações', icon: Settings, roles: [UserRole.STUDENT, UserRole.TEACHER, UserRole.DIRECTOR, UserRole.SYSTEM_DIRECTOR] },
  ].filter(item => item.roles.includes(user.role));

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar Lensis Style */}
      <aside className="w-72 bg-[#2C1A1A] text-white flex flex-col shadow-2xl z-20">
        <div className="p-6">
          <div className="flex flex-col items-center text-center">
             <div className="bg-white/5 p-4 rounded-2xl w-full flex items-center justify-center border border-white/5 hover:border-[#B31B21]/50 transition-all duration-500 group">
                <img 
                  src="https://biteduc.com.br/download/logLensis.png" 
                  alt="Lensis Logo" 
                  className="h-14 w-auto object-contain drop-shadow-2xl group-hover:scale-105 transition-transform"
                  onError={(e) => {
                    e.currentTarget.src = "https://placehold.co/200x60/B31B21/white?text=LENSIS";
                  }}
                />
             </div>
             <div className="mt-4 space-y-0.5">
                <p className="text-[10px] font-black text-[#F39200] uppercase tracking-[0.25em]">Lensis System</p>
                <p className="text-[8px] font-medium text-slate-500 uppercase tracking-widest">Ampliando seu Conhecimento</p>
             </div>
          </div>
        </div>

        <nav className="flex-1 px-5 py-4 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-5 py-3 rounded-2xl transition-all duration-300 group ${
                activeTab === item.id 
                  ? 'bg-[#B31B21] text-white shadow-xl shadow-red-950/40 translate-x-1' 
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon className={`w-4.5 h-4.5 transition-transform group-hover:scale-110 ${activeTab === item.id ? 'text-white' : 'text-slate-500'}`} />
                <span className="font-bold text-sm tracking-tight">{item.label}</span>
              </div>
              {activeTab === item.id && <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-white/5 bg-black/20">
          <div className="flex items-center gap-4 px-2 py-3 mb-6 bg-white/5 rounded-2xl border border-white/5">
            <div className="w-10 h-10 rounded-xl bg-[#F39200] flex items-center justify-center font-black text-white text-lg shadow-lg shadow-amber-900/20 shrink-0">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 truncate">
              <p className="text-xs font-black truncate text-white">{user.name}</p>
              <p className="text-[9px] text-slate-500 uppercase font-black tracking-tighter">{user.role}</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 text-red-400 hover:bg-[#B31B21] hover:text-white rounded-xl transition-all font-bold text-xs border border-red-500/20"
          >
            <LogOut className="w-4 h-4" />
            <span>Encerrar Sessão</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative">
        <header className="h-20 bg-white/90 backdrop-blur-xl border-b border-slate-200 flex items-center justify-between px-10 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="h-8 w-1 bg-[#B31B21] rounded-full"></div>
            <h1 className="text-xl font-black text-[#2C1A1A] tracking-tight">
              {menuItems.find(i => i.id === activeTab)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Unidade Escolar</span>
              <span className="text-sm font-bold text-[#B31B21] italic">
                {/* FIX: Use schools prop to find school name */}
                {user.schoolId ? schools.find(s => s.id === user.schoolId)?.name : 'Administração Central'}
              </span>
            </div>
            <div className="h-10 w-px bg-slate-200"></div>
            <div className="flex items-center gap-2 bg-[#F39200]/10 text-[#F39200] px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-[#F39200]/20">
              <div className="w-2 h-2 bg-[#F39200] rounded-full animate-pulse"></div>
              Motor TRI Ativo
            </div>
          </div>
        </header>
        <div className="p-10 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
