
import React, { useState, useEffect } from 'react';
import { User, UserRole, Exam, Descriptor, School, Class, ExamAttempt } from './types';
import { supabase } from './services/supabaseClient';
import { INITIAL_BNCC_DESCRIPTORS, MOCK_EXAMS, MOCK_QUESTIONS } from './constants';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import QuestionBank from './components/QuestionBank';
import StudentExam from './components/StudentExam';
import CreateExam from './components/CreateExam';
import PlanningModule from './components/PlanningModule';
import DescriptorManagement from './components/DescriptorManagement';
import SchoolManagement from './components/SchoolManagement';
import ClassManagement from './components/ClassManagement';
import UserManagement from './components/UserManagement';
import AIBillingModule from './components/AIBillingModule';
import SettingsModule from './components/SettingsModule';
import ResultsModule from './components/ResultsModule';
import BrandingModule from './components/BrandingModule';
import { 
  GraduationCap, ChevronRight, Sparkles, Users, Building2, 
  ArrowLeft, Loader2, AlertCircle 
} from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [takingExam, setTakingExam] = useState<Exam | null>(null);
  
  // Estados de Login
  const [loginRole, setLoginRole] = useState<UserRole | null>(null);
  const [registrationInput, setRegistrationInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  // Estados de Dados (Agora vêm do Supabase)
  const [allExams, setAllExams] = useState<Exam[]>(MOCK_EXAMS); // Manter mockado por simplicidade
  const [schools, setSchools] = useState<School[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [bnccDescriptors, setBnccDescriptors] = useState<Record<string, Descriptor[]>>(INITIAL_BNCC_DESCRIPTORS);
  const [examAttempts, setExamAttempts] = useState<ExamAttempt[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const initApp = async () => {
      setLoading(true);
      try {
        const { data: usersData, error: usersError } = await supabase.from('users').select('*');
        if (usersError) throw usersError;
        setUsers(usersData || []);
        
        const { data: schoolsData, error: schoolsError } = await supabase.from('schools').select('*');
        if (schoolsError) throw schoolsError;
        setSchools(schoolsData || []);

        const { data: classesData, error: classesError } = await supabase.from('classes').select('*');
        if (classesError) throw classesError;
        setClasses(classesData || []);

        const { data: attemptsData, error: attemptsError } = await supabase.from('exam_attempts').select('*');
        if (attemptsError) throw attemptsError;
        // Ajuste de snake_case para camelCase
        setExamAttempts(attemptsData?.map(a => ({
          ...a,
          examId: a.exam_id,
          studentId: a.student_id,
          schoolId: a.school_id,
          classId: a.class_id,
          scoreTRI: a.score_tri,
          correctCount: a.correct_count,
          completedAt: a.completed_at,
          timeTakenSeconds: a.time_taken_seconds
        })) || []);

      } catch (err) {
        console.error("Erro na inicialização Lensis:", err);
        setLoginError("Falha ao conectar com o banco de dados.");
      } finally {
        setLoading(false);
      }
    };

    initApp();
  }, []);

  const refetchAllData = async () => {
      // Função para recarregar todos os dados após uma mutação
      const { data: usersData } = await supabase.from('users').select('*');
      setUsers(usersData || []);
      const { data: schoolsData } = await supabase.from('schools').select('*');
      setSchools(schoolsData || []);
      const { data: classesData } = await supabase.from('classes').select('*');
      setClasses(classesData || []);
  };
  
  const handleUpdateSchool = async (updatedSchool: School) => {
    const { data, error } = await supabase
      .from('schools')
      .update({ name: updatedSchool.name, city: updatedSchool.city, logoUrl: updatedSchool.logoUrl })
      .eq('id', updatedSchool.id);
    if (!error) {
      setSchools(prev => prev.map(s => s.id === updatedSchool.id ? updatedSchool : s));
    }
  };

  const handleSaveClass = async (updatedClass: Class) => {
    const classToSave = {
      id: updatedClass.id,
      name: updatedClass.name,
      school_id: updatedClass.schoolId,
      grade: updatedClass.grade,
      shift: updatedClass.shift,
      teacher_ids: updatedClass.teacherIds,
      student_ids: updatedClass.studentIds
    };
    const { data, error } = await supabase.from('classes').upsert(classToSave);
    if (!error) {
       await refetchAllData();
    }
  };

  const handleDeleteClass = async (id: string) => {
     const { error } = await supabase.from('classes').delete().eq('id', id);
     if (!error) {
       setClasses(prev => prev.filter(c => c.id !== id));
     }
  };
  
  const handleTryLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoading(true);

    const { data: foundUser, error } = await supabase
      .from('users')
      .select('*')
      .eq('registration', registrationInput)
      .eq('role', loginRole)
      .single();

    if (error || !foundUser) {
      setLoginError('Matrícula ou perfil não identificado no sistema.');
      setLoading(false);
      return;
    }
    
    if (foundUser.password === passwordInput) {
      // Ajuste de snake_case para camelCase ao logar
      setUser({
        ...foundUser,
        schoolId: foundUser.school_id,
        classId: foundUser.class_id,
        gradeLevel: foundUser.grade_level,
        schoolIds: foundUser.school_ids,
        classIds: foundUser.class_ids,
        gradeLevels: foundUser.grade_levels,
        biometricId: foundUser.biometric_id,
      });
      setLoginRole(null);
      setActiveTab('dashboard');
      setRegistrationInput('');
      setPasswordInput('');
    } else {
      setLoginError('Senha incorreta. Verifique suas credenciais.');
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    setUser(null);
    setActiveTab('dashboard');
    setTakingExam(null);
  };

  const handlePasswordChange = async (newPassword: string) => {
    if (!user) return;
    const { data, error } = await supabase
      .from('users')
      .update({ password: newPassword })
      .eq('id', user.id)
      .select()
      .single();

    if (data) {
      setUser({ ...user, password: newPassword });
    }
  };

  const handleFinishExam = async (scoreTRI: number, correctCount: number, responses: number[], timeTakenSeconds: number) => {
    if (user && takingExam) {
      const attemptToSave = {
        id: `att-${Date.now()}`,
        exam_id: takingExam.id,
        student_id: user.id,
        school_id: user.schoolId || '',
        class_id: user.classId || '',
        responses,
        score_tri: scoreTRI,
        correct_count: correctCount,
        completed_at: new Date().toISOString(),
        time_taken_seconds: timeTakenSeconds
      };

      const { data, error } = await supabase.from('exam_attempts').insert(attemptToSave);
      
      if (!error) {
        const newAttempt: ExamAttempt = {
          id: attemptToSave.id,
          examId: attemptToSave.exam_id,
          studentId: attemptToSave.student_id,
          schoolId: attemptToSave.school_id,
          classId: attemptToSave.class_id,
          responses, scoreTRI, correctCount,
          completedAt: attemptToSave.completed_at,
          timeTakenSeconds,
        };
        setExamAttempts(prev => [...prev, newAttempt]);
      }
      setTakingExam(null);
      setActiveTab('results');
    }
  };

  if (loading && !user) {
    return (
      <div className="min-h-screen bg-[#2C1A1A] flex items-center justify-center">
        <div className="flex flex-col items-center gap-6">
          <Loader2 className="w-16 h-16 text-[#B31B21] animate-spin" />
          <p className="text-white/40 font-black uppercase tracking-[0.3em] text-[10px]">Lensis: Conectando ao Banco de Dados</p>
        </div>
      </div>
    );
  }

  // PORTAL DE ACESSO (LOGIN)
  if (!user) {
    return (
      <div className="min-h-screen bg-[#2C1A1A] flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-[#B31B21] rounded-full blur-[150px]"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#F39200] rounded-full blur-[120px]"></div>
        </div>

        <div className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-2 bg-white rounded-[3.5rem] overflow-hidden shadow-[0_60px_120px_-20px_rgba(0,0,0,0.6)] border border-white/10 relative z-10 animate-in fade-in zoom-in duration-500">
          <div className="bg-gradient-to-br from-[#B31B21] via-[#B31B21] to-[#2C1A1A] p-16 text-white flex flex-col justify-between relative overflow-hidden">
            <div className="space-y-12 relative z-10">
              <div className="bg-white/95 p-8 rounded-[2.5rem] w-full flex flex-col items-center justify-center shadow-2xl">
                <img src="https://biteduc.com.br/download/logLensis.png" alt="Lensis" className="max-h-24 w-auto" />
              </div>
              <div className="space-y-4">
                <h1 className="text-4xl font-black uppercase italic tracking-tighter">Lensis Pro</h1>
                <p className="text-[#F39200] text-sm font-black uppercase tracking-[0.25em]">Cloud Infrastructure & TRI Engine</p>
                <p className="text-white/80 text-lg font-medium leading-relaxed">
                  Sistema de avaliação avançado agora integrado ao Supabase para alta disponibilidade.
                </p>
              </div>
            </div>
          </div>

          <div className="p-16 space-y-10 bg-white flex flex-col justify-center">
            {!loginRole ? (
              <div className="space-y-10 animate-in slide-in-from-right">
                <div className="space-y-2">
                  <h2 className="text-3xl font-black text-[#2C1A1A] tracking-tighter uppercase italic">Portal de Acesso</h2>
                  <p className="text-slate-400 font-semibold text-sm">Selecione seu perfil institucional.</p>
                </div>
                <div className="space-y-3">
                  {[
                    { role: UserRole.STUDENT, label: 'Portal do Estudante', icon: GraduationCap, color: 'hover:border-[#F39200] hover:text-[#F39200]' },
                    { role: UserRole.TEACHER, label: 'Portal do Professor', icon: Sparkles, color: 'hover:border-[#B31B21] hover:text-[#B31B21]' },
                    { role: UserRole.DIRECTOR, label: 'Diretoria Escolar', icon: Building2, color: 'hover:border-[#2C1A1A] hover:text-[#2C1A1A]' },
                    { role: UserRole.SYSTEM_DIRECTOR, label: 'Administração Rede', icon: Users, color: 'hover:border-[#B31B21] hover:text-[#B31B21]' },
                  ].map((item) => (
                    <button
                      key={item.role}
                      onClick={() => setLoginRole(item.role)}
                      className={`w-full flex items-center justify-between p-6 rounded-[1.75rem] border-2 border-slate-50 bg-slate-50/50 transition-all duration-300 group shadow-sm ${item.color}`}
                    >
                      <div className="flex items-center gap-5">
                        <item.icon className="w-6 h-6 text-[#2C1A1A]" />
                        <span className="font-black text-lg tracking-tight">{item.label}</span>
                      </div>
                      <ChevronRight className="w-5 h-5 opacity-20" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-8 animate-in slide-in-from-right">
                <button onClick={() => {setLoginRole(null); setLoginError('');}} className="flex items-center gap-2 text-[#B31B21] font-black uppercase text-xs tracking-widest"><ArrowLeft className="w-4 h-4" /> Voltar</button>
                <div className="space-y-2">
                   <h2 className="text-3xl font-black text-[#2C1A1A] tracking-tighter uppercase italic">{loginRole}</h2>
                   <p className="text-slate-400 font-semibold text-sm">Insira suas credenciais de acesso.</p>
                </div>
                <form onSubmit={handleTryLogin} className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Matrícula</label>
                      <input 
                        className="w-full p-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-[#B31B21] outline-none font-black"
                        value={registrationInput} onChange={e => setRegistrationInput(e.target.value)} placeholder="Ex: PRF-501" required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Senha</label>
                      <input 
                        type="password"
                        className="w-full p-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-[#B31B21] outline-none font-black"
                        value={passwordInput} onChange={e => setPasswordInput(e.target.value)} placeholder="••••••••" required
                      />
                    </div>
                  </div>
                  {loginError && <div className="p-4 bg-red-50 rounded-xl text-red-600 font-black text-xs uppercase flex items-center gap-2"><AlertCircle className="w-4 h-4"/> {loginError}</div>}
                  <button type="submit" className="w-full py-5 bg-[#B31B21] text-white font-black rounded-[1.75rem] shadow-2xl uppercase tracking-widest italic disabled:opacity-50 flex items-center justify-center" disabled={loading}>
                    {loading ? <Loader2 className="w-6 h-6 animate-spin"/> : 'Acessar Lensis'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // APP LOGADO - GARANTIDO QUE USER NÃO É NULO
  return (
    <Layout user={user} onLogout={handleLogout} activeTab={activeTab} setActiveTab={setActiveTab} schools={schools}>
      {takingExam ? (
        <StudentExam exam={takingExam} onFinish={handleFinishExam} schools={schools} />
      ) : (
        <>
          {activeTab === 'dashboard' && <Dashboard user={user} attempts={examAttempts} schools={schools} classes={classes} users={users} />}
          {activeTab === 'planning' && <PlanningModule user={user} schools={schools} classes={classes} bnccDescriptors={bnccDescriptors} />}
          {activeTab === 'exams' && (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {allExams.map(exam => (
                   <div key={exam.id} className="bg-white p-10 rounded-[3rem] border border-slate-100 hover:border-[#B31B21] transition-all group">
                      <h3 className="text-xl font-black text-[#2C1A1A] uppercase italic mb-6">{exam.title}</h3>
                      <button onClick={() => setTakingExam(exam)} className="w-full py-4 bg-[#B31B21] text-white rounded-2xl font-black uppercase text-xs tracking-widest">Iniciar Prova</button>
                   </div>
                ))}
             </div>
          )}
          {activeTab === 'results' && <ResultsModule user={user} attempts={examAttempts} exams={allExams} users={users} classes={classes} />}
          {activeTab === 'create-exam' && <CreateExam user={user} onCreated={e => setAllExams([...allExams, e])} />}
          {activeTab === 'questions' && <QuestionBank user={user} globalDescriptors={bnccDescriptors} />}
          {activeTab === 'branding' && <BrandingModule user={user} schools={schools} onUpdateSchool={handleUpdateSchool} />}
          {activeTab === 'descriptors' && <DescriptorManagement descriptors={bnccDescriptors} onSave={()=>{}} onDelete={()=>{}} />}
          {activeTab === 'schools' && <SchoolManagement schools={schools} onSave={()=>{}} onDelete={()=>{}} />}
          {activeTab === 'users' && <UserManagement users={users} schools={schools} classes={classes} onSave={()=>{}} onDelete={()=>{}} />}
          {activeTab === 'classes' && (
            <ClassManagement 
              classes={classes} 
              schools={schools}
              teachers={users.filter(u => u.role === UserRole.TEACHER)}
              onSave={handleSaveClass}
              onDelete={handleDeleteClass}
            />
          )}
          {activeTab === 'billing' && <AIBillingModule />}
          {activeTab === 'settings' && <SettingsModule user={user} onPasswordChange={handlePasswordChange} />}
        </>
      )}
    </Layout>
  );
};

export default App;
