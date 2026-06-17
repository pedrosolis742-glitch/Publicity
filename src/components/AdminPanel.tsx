import React, { useState, useEffect } from 'react';
import { 
  Users, BarChart3, Mail, ShieldCheck, LogOut, Check, X, ShieldAlert, Sparkles, Plus, 
  Trash2, Phone, MessageSquare, Clock, Globe, RefreshCw, Key, ToggleLeft, ToggleRight,
  TrendingUp, Award, UserPlus, Database
} from 'lucide-react';
import { 
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { UserProfile, Lead, AdminLog } from '../types';
import { generateBaseStats } from '../utils';

interface AdminPanelProps {
  currentUser: UserProfile;
  users: UserProfile[];
  leads: Lead[];
  logs: AdminLog[];
  onLogOut: () => void;
  onUpdateUsers: (newUsers: UserProfile[]) => void;
  onUpdateLeads: (newLeads: Lead[]) => void;
  onAddLog: (action: string, user: string) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  currentUser,
  users,
  leads,
  logs,
  onLogOut,
  onUpdateUsers,
  onUpdateLeads,
  onAddLog,
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'leads' | 'logs'>('dashboard');
  
  // Real-time auto reload/pulse trigger to demonstrate live changes
  const [realtimePulse, setRealtimePulse] = useState(false);
  const [tickerVisits, setTickerVisits] = useState(1832);

  // Users Form states
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<'Administrador' | 'Asesor' | 'Soporte'>('Asesor');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUser2FA, setNewUser2FA] = useState(false);

  // Form error
  const [formError, setFormError] = useState('');

  // Auto incremental visitor ticks for simulation
  useEffect(() => {
    const timer = setInterval(() => {
      // Simulate spontaneous visitor ticks
      setTickerVisits(prev => prev + Math.floor(Math.random() * 3 + 1));
      setRealtimePulse(true);
      setTimeout(() => setRealtimePulse(false), 900);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  const stats = generateBaseStats(leads);

  // Add user logic
  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!newUserName || !newUserEmail || !newUserPhone) {
      setFormError('Todos los campos son totalmente obligatorios.');
      return;
    }

    if (users.some(u => u.email.toLowerCase() === newUserEmail.toLowerCase())) {
      setFormError('Este correo corporativo ya se encuentra asignado a un miembro.');
      return;
    }

    const brandColors = ['bg-brick', 'bg-amber-brand', 'bg-emerald-600', 'bg-blue-600', 'bg-indigo-600', 'bg-pink-600'];
    const randomColor = brandColors[Math.floor(Math.random() * brandColors.length)];

    const created: UserProfile = {
      id: `usr-${Date.now()}`,
      name: newUserName,
      email: newUserEmail,
      role: newUserRole,
      phone: newUserPhone,
      active: true,
      twoFactorEnabled: newUser2FA,
      avatarColor: randomColor,
      registeredDate: new Date().toISOString().split('T')[0],
    };

    onUpdateUsers([...users, created]);
    onAddLog(`Usuario creado: ${created.name} (${created.role})`, currentUser.email);

    // Reset Form
    setIsAddingUser(false);
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPhone('');
    setNewUser2FA(false);
  };

  // Toggle user active state
  const handleToggleActive = (userId: string) => {
    const found = users.find(u => u.id === userId);
    if (!found) return;

    if (found.id === currentUser.id) {
      alert('Error de Seguridad: No puedes desactivar tu propio usuario desde la sesión actual.');
      return;
    }

    const updated = users.map(u => {
      if (u.id === userId) {
        return { ...u, active: !u.active };
      }
      return u;
    });

    onUpdateUsers(updated);
    onAddLog(`Estado de cuenta modificado para ${found.name} (Habilitado: ${!found.active})`, currentUser.email);
  };

  // Toggle user 2FA requirement
  const handleToggle2FA = (userId: string) => {
    const found = users.find(u => u.id === userId);
    if (!found) return;

    const updated = users.map(u => {
      if (u.id === userId) {
        return { ...u, twoFactorEnabled: !u.twoFactorEnabled };
      }
      return u;
    });

    onUpdateUsers(updated);
    onAddLog(`Seguridad 2FA modificada para ${found.name} (2FA Requerido: ${!found.twoFactorEnabled})`, currentUser.email);
  };

  // Process Lead State
  const handleChangeLeadStatus = (leadId: string, newStatus: 'Pendiente' | 'Contactado' | 'Contratado') => {
    const found = leads.find(l => l.id === leadId);
    if (!found) return;

    const updated = leads.map(l => {
      if (l.id === leadId) {
        return { ...l, status: newStatus };
      }
      return l;
    });

    onUpdateLeads(updated);
    onAddLog(`Lead "${found.clientName}" marcado como [${newStatus}]`, currentUser.email);
  };

  // Delete lead
  const handleDeleteLead = (leadId: string) => {
    const found = leads.find(l => l.id === leadId);
    if (!found) return;

    const updated = leads.filter(l => l.id !== leadId);
    onUpdateLeads(updated);
    onAddLog(`Lead eliminado del sistema permanente: ${found.clientName}`, currentUser.email);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans flex flex-col transition-all duration-300">
      
      {/* Dynamic Header */}
      <header className="bg-zinc-900 border-b border-zinc-800 p-4 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-brick rounded-xl text-white">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-widest text-white">PUBLI<span className="text-amber-brand">PRO</span></span>
                <span className="text-[10px] bg-amber-brand/10 text-amber-brand font-bold px-2 py-0.5 rounded-full uppercase border border-amber-brand/10">Admin Hub</span>
              </div>
              <p className="text-xs text-zinc-400">Control de Visibilidad y Clientes en Tiempo Real</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            {/* Realtime database status bar */}
            <div className="flex items-center gap-2 bg-zinc-950/80 px-3 py-1.5 rounded-lg border border-zinc-800 text-[11px] font-mono">
              <span className={`h-2 w-2 rounded-full bg-emerald-500 ${realtimePulse ? 'animate-ping' : ''}`}></span>
              <span className="text-zinc-400">BASE DE DATOS EN VIVO</span>
            </div>

            {/* Logged in User Profile badge */}
            <div className="flex items-center gap-2 bg-zinc-800/80 p-1.5 pr-3 rounded-full border border-zinc-700">
              <div className={`w-8 h-8 rounded-full ${currentUser.avatarColor} flex items-center justify-center font-bold text-xs text-white`}>
                {currentUser.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="text-left hidden sm:block">
                <span className="text-xs font-bold block leading-relaxed text-zinc-200">{currentUser.name}</span>
                <span className="text-[9px] text-amber-brand font-semibold block leading-none">{currentUser.role}</span>
              </div>
            </div>

            {/* Logout trigger */}
            <button
              onClick={onLogOut}
              className="p-2.5 bg-zinc-800 text-zinc-300 hover:text-red-400 hover:bg-zinc-750 rounded-xl transition-all border border-zinc-700 cursor-pointer"
              title="Cerrar Sesión Segura"
            >
              <LogOut className="w-4.5 h-4.5" />
            </button>
          </div>

        </div>
      </header>

      {/* Primary Layout Grid */}
      <div className="max-w-7xl mx-auto w-full flex-grow p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Navigation Sidebar */}
        <div className="lg:col-span-3">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible sticky top-24">
            
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap min-w-max lg:w-full ${
                activeTab === 'dashboard' ? 'bg-amber-brand text-zinc-950' : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white'
              }`}
            >
              <BarChart3 className="w-4.5 h-4.5" />
              <span>Reportes Estadísticos</span>
            </button>

            <button
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap min-w-max lg:w-full ${
                activeTab === 'users' ? 'bg-amber-brand text-zinc-950' : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white'
              }`}
            >
              <Users className="w-4.5 h-4.5" />
              <span>Gestión de Usuarios</span>
            </button>

            <button
              onClick={() => setActiveTab('leads')}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap lg:w-full relative ${
                activeTab === 'leads' ? 'bg-amber-brand text-zinc-950' : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white'
              }`}
            >
              <Mail className="w-4.5 h-4.5" />
              <span>Buzón de Leads</span>
              {leads.filter(l => l.status === 'Pendiente').length > 0 && (
                <span className={`absolute right-3 top-3 px-1.5 py-0.5 rounded text-[9px] font-extrabold ${activeTab === 'leads' ? 'bg-zinc-950 text-white' : 'bg-brick text-white animate-bounce'}`}>
                  {leads.filter(l => l.status === 'Pendiente').length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('logs')}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap min-w-max lg:w-full ${
                activeTab === 'logs' ? 'bg-amber-brand text-zinc-950' : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4.5 h-4.5" />
              <span>Seguridad & Logs</span>
            </button>

          </div>
        </div>

        {/* Content Box */}
        <div className="lg:col-span-9">
          
          {/* TAB: REPORTES ESTADÍSTICOS (DASHBOARD) */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              
              {/* Highlight KPI Cards Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4.5 relative overflow-hidden">
                  <span className="text-zinc-400 text-[10px] font-bold uppercase tracking-widest block mb-1">Visitas del Sitio</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-white">{tickerVisits}</span>
                    <span className="text-xs text-emerald-400 font-bold flex items-center">
                      <TrendingUp className="w-3.5 h-3.5 inline" /> +16%
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-500 mt-2 block leading-none">Actualizado en vivo</p>
                  <div className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-zinc-850 flex items-center justify-center text-zinc-500">
                    <Globe className="w-4 h-4" />
                  </div>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4.5 relative overflow-hidden">
                  <span className="text-zinc-400 text-[10px] font-bold uppercase tracking-widest block mb-1">Leads Recibidos</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-amber-brand">{stats.totalLeads}</span>
                    <span className="text-xs text-zinc-400 font-medium font-mono">Prospectos</span>
                  </div>
                  <p className="text-[10px] text-zinc-500 mt-2 block leading-none">Generados en Landing</p>
                  <div className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-zinc-850 flex items-center justify-center text-zinc-500">
                    <Mail className="w-4 h-4" />
                  </div>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4.5 relative overflow-hidden">
                  <span className="text-zinc-400 text-[10px] font-bold uppercase tracking-widest block mb-1">Contratados (Éxito)</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-emerald-400">{stats.closedLeads}</span>
                    <span className="text-xs text-zinc-400 font-medium">Trabajos</span>
                  </div>
                  <p className="text-[10px] text-zinc-500 mt-2 block leading-none">Negocios ganados</p>
                  <div className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-zinc-850 flex items-center justify-center text-zinc-500">
                    <Award className="w-4 h-4" />
                  </div>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4.5 relative overflow-hidden">
                  <span className="text-zinc-400 text-[10px] font-bold uppercase tracking-widest block mb-1">Tasa de Conversión</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-brick">{stats.conversionRate}%</span>
                    <span className="text-xs text-brick-deep font-bold">Óptimo</span>
                  </div>
                  <p className="text-[10px] text-zinc-500 mt-2 block leading-none">Porcentaje de cierre</p>
                  <div className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-zinc-850 flex items-center justify-center text-brick">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>

              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* Chart 1: Daily Conversion Flow */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 md:col-span-8">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h4 className="text-sm font-bold text-white uppercase tracking-wider">Flujo Semanal de Interacciones</h4>
                      <p className="text-xs text-zinc-400 mt-0.5">Visitas frente a conversión de leads ingresados</p>
                    </div>
                    <span className="text-[10px] bg-zinc-800 text-zinc-400 font-mono px-2 py-1 rounded font-bold">Tiempo Real</span>
                  </div>

                  <div className="h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={stats.dailyLeadsChart}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="visitasColor" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#FF9F3E" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#FF9F3E" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="leadsColor" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#C2491F" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#C2491F" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                        <XAxis dataKey="name" stroke="#71717a" fontSize={11} strokeWidth={1} />
                        <YAxis stroke="#71717a" fontSize={11} strokeWidth={1} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#18181b', borderColor: '#3f3f46', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                        />
                        <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                        <Area type="monotone" dataKey="visitas" stroke="#FF9F3E" fillOpacity={1} fill="url(#visitasColor)" name="Visitas" strokeWidth={2.5} />
                        <Area type="monotone" dataKey="leads" stroke="#C2491F" fillOpacity={1} fill="url(#leadsColor)" name="Leads" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Chart 2: Product Popularity Pie */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 md:col-span-4 flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-1">Distribución de Pedidos</h4>
                    <p className="text-xs text-zinc-400">Servicios publicitarios más demandados</p>
                  </div>

                  <div className="h-[180px] my-4 relative flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stats.distributionChart}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {stats.distributionChart.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#18181b', borderColor: '#3f3f46', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute text-center">
                      <span className="text-2xl font-black text-white">45%</span>
                      <span className="text-[9px] text-zinc-400 block uppercase font-bold tracking-wider">Exterior</span>
                    </div>
                  </div>

                  {/* Legends */}
                  <div className="space-y-1.5 text-xs text-zinc-300">
                    {stats.distributionChart.map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 truncate">
                          <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: item.color }}></span>
                          <span className="text-zinc-400 truncate">{item.name}</span>
                        </div>
                        <span className="font-bold">{item.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Sells Goal Progression */}
              <div className="bg-gradient-to-r from-brick/20 to-amber-brand/10 border border-brick/20 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex gap-4 items-center">
                  <div className="p-3 bg-amber-brand text-zinc-950 rounded-xl hidden sm:block">
                    <Sparkles className="w-6 h-6 animate-spin" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-amber-brand">¡Meta de Ventas del Trimestre al 82%!</h4>
                    <p className="text-xs text-zinc-300 mt-1">Has transformado la visibilidad de 14 pequeños locales en el mes de Junio con alta rentabilidad.</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    const newLead: Lead = {
                      id: `lead-sim-${Date.now()}`,
                      clientName: 'Demo Súper Rápido',
                      email: 'demo@negocio.com',
                      phone: '+58 412 777 0000',
                      message: 'Me interesan letreros iluminados Publi Pro!',
                      date: new Date().toISOString().replace('T', ' ').substr(0, 16),
                      status: 'Pendiente',
                    };
                    onUpdateLeads([newLead, ...leads]);
                    onAddLog('Simulación: Cliente potencial autogenerado en tiempo real', 'Sistema Demo');
                  }}
                  className="bg-white hover:bg-zinc-100 text-zinc-950 font-bold py-2 px-4 rounded-lg text-xs tracking-wider transition-all cursor-pointer whitespace-nowrap active:scale-97"
                >
                  ⚡ Simular Nuevo Lead
                </button>
              </div>

            </div>
          )}

          {/* TAB: GESTIÓN DE USUARIOS */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-lg font-bold text-white">Miembros del Equipo</h3>
                  <p className="text-xs text-zinc-400">Gestiona accesos, estados de cuenta y requerimientos de 2FA</p>
                </div>
                
                <button
                  onClick={() => setIsAddingUser(!isAddingUser)}
                  className="bg-brick hover:bg-brick-deep text-white font-bold py-2 px-4 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Nuevo Miembro</span>
                </button>
              </div>

              {/* ADD USER FORM DRAWER */}
              {isAddingUser && (
                <form onSubmit={handleCreateUser} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 animate-fade-in text-left">
                  <div className="flex justify-between items-center pb-2 border-b border-zinc-805">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-brand">Registrar Miembro del Equipo</span>
                    <button type="button" onClick={() => setIsAddingUser(false)} className="text-zinc-500 hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-zinc-400 font-bold mb-1">Nombre Completo</label>
                      <input
                        type="text"
                        required
                        value={newUserName}
                        onChange={(e) => setNewUserName(e.target.value)}
                        placeholder="Ej. Gabriela Rondón"
                        className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-400 font-bold mb-1">Correo Corporativo</label>
                      <input
                        type="email"
                        required
                        value={newUserEmail}
                        onChange={(e) => setNewUserEmail(e.target.value)}
                        placeholder="gabriela@publipro.com"
                        className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-400 font-bold mb-1">Teléfono Corporativo</label>
                      <input
                        type="text"
                        required
                        value={newUserPhone}
                        onChange={(e) => setNewUserPhone(e.target.value)}
                        placeholder="+58 412 555 1234"
                        className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-400 font-bold mb-1">Rol / Privilegios</label>
                      <select
                        value={newUserRole}
                        onChange={(e) => setNewUserRole(e.target.value as any)}
                        className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-300"
                      >
                        <option value="Administrador">Administrador (Acceso total)</option>
                        <option value="Asesor">Asesor (Contacto y leads)</option>
                        <option value="Soporte">Soporte (Lectura y bitácora)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-zinc-950 p-3 rounded-lg border border-zinc-805">
                    <input
                      type="checkbox"
                      id="enablemfa"
                      checked={newUser2FA}
                      onChange={(e) => setNewUser2FA(e.target.checked)}
                      className="accent-amber-brand h-4 w-4"
                    />
                    <label htmlFor="enablemfa" className="text-xs font-semibold text-zinc-300 cursor-pointer">
                      💡 Exigir Verificación en Dos Pasos (2FA) al iniciar sesión por motivos de seguridad
                    </label>
                  </div>

                  {formError && (
                    <p className="text-xs text-brick font-bold">{formError}</p>
                  )}

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingUser(false)}
                      className="px-4 py-2 bg-zinc-800 text-zinc-400 hover:text-white rounded-lg text-xs"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-amber-brand text-zinc-950 font-bold rounded-lg text-xs"
                    >
                      Asignar y Guardar
                    </button>
                  </div>
                </form>
              )}

              {/* Users List Table */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-lg">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-zinc-950 text-zinc-400 text-[10px] font-bold uppercase tracking-wider border-b border-zinc-800">
                        <th className="p-4">Miembro</th>
                        <th className="p-4">Privilegios</th>
                        <th className="p-4">Contacto</th>
                        <th className="p-4 text-center">Seguridad 2FA</th>
                        <th className="p-4 text-center">Estado de Cuenta</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800 text-xs">
                      {users.map((user) => (
                        <tr key={user.id} className="hover:bg-zinc-850 transition-colors">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-full ${user.avatarColor} flex items-center justify-center font-bold text-white text-xs`}>
                                {user.name.split(' ').map(n => n[0]).join('')}
                              </div>
                              <div>
                                <span className="font-bold text-white block">{user.name}</span>
                                <span className="text-[10px] text-zinc-500 font-mono">{user.email}</span>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              user.role === 'Administrador' ? 'bg-brick/20 text-orange-200' :
                              user.role === 'Asesor' ? 'bg-emerald-500/15 text-emerald-200' : 'bg-blue-500/15 text-blue-200'
                            }`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="p-4 text-zinc-300 font-mono">{user.phone}</td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => handleToggle2FA(user.id)}
                              className="focus:outline-none cursor-pointer"
                              title="Click para cambiar requerimiento 2FA"
                            >
                              {user.twoFactorEnabled ? (
                                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full">
                                  <Key className="w-3.5 h-3.5" /> Requerido (Activo)
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-zinc-500 bg-zinc-950 px-2 py-1 rounded-full">
                                  Desactivado (Solo clave)
                                </span>
                              )}
                            </button>
                          </td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => handleToggleActive(user.id)}
                              className="focus:outline-none cursor-pointer"
                              title={user.id === currentUser.id ? "No puedes desactivarte a ti mismo" : "Presiona para alternar estado"}
                            >
                              {user.active ? (
                                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 bg-emerald-500/5 border border-emerald-500/10 px-2 py-0.5 rounded-full">
                                  🟢 Activo
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-zinc-400 bg-zinc-950 px-2 py-0.5 rounded-full border border-zinc-800">
                                  ⚫ Suspendido
                                </span>
                              )}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB: BUZÓN DE LEADS */}
          {activeTab === 'leads' && (
            <div className="space-y-6">
              
              <div>
                <h3 className="text-lg font-bold text-white">Buzón de Solicitudes de Clientes</h3>
                <p className="text-xs text-zinc-400">Prospectos listados en tiempo real directo del formulario de contacto.</p>
              </div>

              {leads.length === 0 ? (
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-12 text-center text-zinc-500">
                  <Mail className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
                  No hay solicitudes registradas en la base de datos.<br />
                  Completa el formulario en la landing page principal para verlo aparecer al instante.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {leads.map((lead) => (
                    <div
                      key={lead.id}
                      className="bg-zinc-900 border border-zinc-805 rounded-2xl p-5 flex flex-col justify-between hover:border-zinc-700 transition-all shadow-md relative"
                    >
                      <div>
                        {/* Header card info */}
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-bold text-white text-sm">{lead.clientName}</h4>
                            <span className="text-[10px] text-zinc-500 block font-mono">{lead.date}</span>
                          </div>
                          
                          {/* Dropdown status switcher */}
                          <select
                            value={lead.status}
                            onChange={(e) => handleChangeLeadStatus(lead.id, e.target.value as any)}
                            className={`text-[10px] font-bold px-2.5 py-1 rounded-full outline-none cursor-pointer border-none ${
                              lead.status === 'Pendiente' ? 'bg-brick text-white' :
                              lead.status === 'Contactado' ? 'bg-amber-brand text-zinc-950' : 'bg-emerald-500 text-zinc-950'
                            }`}
                          >
                            <option value="Pendiente">Pendiente</option>
                            <option value="Contactado">Contactado</option>
                            <option value="Contratado">Contratado</option>
                          </select>
                        </div>

                        {/* Customer note */}
                        <div className="bg-zinc-955 p-3 rounded-xl border border-zinc-800 text-xs text-zinc-300 leading-relaxed min-h-[72px] mb-4">
                          <MessageSquare className="w-3.5 h-3.5 text-zinc-500 inline mr-1.5 shrink-0" />
                          "{lead.message}"
                        </div>
                      </div>

                      {/* Footer actions info */}
                      <div className="flex items-center justify-between pt-3 border-t border-zinc-805 text-[11px]">
                        <div className="flex gap-4 text-zinc-400 font-mono">
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3 text-amber-brand" />
                            {lead.phone}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDeleteLead(lead.id)}
                          className="p-1.5 text-zinc-500 hover:text-red-400 rounded hover:bg-zinc-850 transition-colors cursor-pointer"
                          title="Eliminar Prospecto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* TAB: LOGS DE SEGURIDAD */}
          {activeTab === 'logs' && (
            <div className="space-y-6">
              
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-white">Log de Seguridad & Auditoría</h3>
                  <p className="text-xs text-zinc-400">Trazabilidad en tiempo real sobre intentos de acceso, cambios y 2FA</p>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-zinc-500">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Actualizado en vivo</span>
                </div>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 overflow-hidden font-mono text-xs">
                
                <h4 className="text-xs text-zinc-400 uppercase tracking-widest font-bold mb-4 border-b border-zinc-800 pb-2">
                  Historial de Transacciones Seguras
                </h4>

                <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-2">
                  {logs.map((log) => (
                    <div
                      key={log.id}
                      className="bg-zinc-950 border border-zinc-805 p-3 rounded-xl flex flex-col md:flex-row justify-between md:items-center gap-2 text-zinc-300 hover:border-zinc-700 transition"
                    >
                      <div className="flex items-start md:items-center gap-2">
                        <span className="text-amber-brand shrink-0">[{log.timestamp}]</span>
                        <span className="text-white font-bold">{log.action}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-zinc-500">
                        <span className="bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded text-zinc-400">{log.user}</span>
                        <span className="hidden sm:inline">IP: {log.ipAddress}</span>
                      </div>
                    </div>
                  ))}
                </div>

              </div>

            </div>
          )}

        </div>

      </div>

      {/* Footer copyright */}
      <footer className="mt-auto py-6 border-t border-zinc-800 text-center text-xs text-zinc-500 bg-zinc-900">
        📍 Servidor de Seguridad Local Activo sobre Puerto 3000 — Google AI Studio Autenticación Protegida.
      </footer>

    </div>
  );
};
