import React, { useState, useEffect } from 'react';
import { 
  Menu, X, Check, ShieldAlert, Key, Smartphone, Globe, Mail, Phone, MessageSquare, 
  ChevronRight, Calendar, UserCheck, BarChart4, ChevronDown, Award, Send, Volume2, ShieldCheck, Lock
} from 'lucide-react';
import { UserProfile, Lead, AdminLog, SimulatedEmail } from './types';
import { INITIAL_USERS, INITIAL_LEADS, INITIAL_LOGS } from './utils';
import { NotificationInbox } from './components/NotificationInbox';
import { LoginModal } from './components/LoginModal';
import { AdminPanel } from './components/AdminPanel';

export default function App() {
  // Global States
  const [users, setUsers] = useState<UserProfile[]>(INITIAL_USERS);
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [logs, setLogs] = useState<AdminLog[]>(INITIAL_LOGS);
  const [simulatedEmails, setSimulatedEmails] = useState<SimulatedEmail[]>([]);
  
  // Auth state
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);

  // FAQ accordion active indexes
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Lead Submission Form State
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientMessage, setClientMessage] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);

  // Sticky header trigger
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Shared Helper Action to append security logs
  const handleAddLog = (action: string, user: string) => {
    const newLog: AdminLog = {
      id: `log-${Date.now()}`,
      action,
      user,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      ipAddress: `${Math.floor(Math.random() * 80 + 120)}.${Math.floor(Math.random() * 200)}.${Math.floor(Math.random() * 100)}.14 (Venezuela)`,
    };
    setLogs(prev => [newLog, ...prev]);
  };

  const handleAddSimulatedEmail = (email: SimulatedEmail) => {
    setSimulatedEmails(prev => [...prev, email]);
  };

  const handleClearEmails = () => {
    setSimulatedEmails([]);
  };

  // Submit Lead Form from Landing
  const handleSubmitLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !clientEmail || !clientPhone || !clientMessage) return;

    const newLead: Lead = {
      id: `lead-${Date.now()}`,
      clientName,
      email: clientEmail,
      phone: clientPhone,
      message: clientMessage,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'Pendiente',
    };

    setLeads(prev => [newLead, ...prev]);
    handleAddLog(`Nuevo prospecto registrado: ${newLead.clientName}`, 'Landing Form');
    
    // Send simulated internal notification email to marketing/admin
    const notifyEmail: SimulatedEmail = {
      id: `notify-${Date.now()}`,
      to: 'ventas@publipro.com',
      subject: `🔔 NUEVO PROSPECTO DETECTADO — ${newLead.clientName.toUpperCase()}`,
      body: `Detalles del Prospecto:\n--------------------------\n👤 Cliente: ${newLead.clientName}\n✉️ Correo: ${newLead.email}\n📞 Teléfono: ${newLead.phone}\n💬 Consulta: "${newLead.message}"\n\nEste prospecto ya está disponible en tu panel administrativo en tiempo real.`,
      timestamp: new Date().toLocaleTimeString()
    };
    handleAddSimulatedEmail(notifyEmail);

    setFormSuccess(true);
    // Reset inputs
    setClientName('');
    setClientEmail('');
    setClientPhone('');
    setClientMessage('');

    // Clear alert banner after timer
    setTimeout(() => {
      setFormSuccess(false);
    }, 6000);
  };

  return (
    <div className="bg-[#f7f4ec] text-[#11151a] font-sans antialiased selection:bg-[#ff9f3e] selection:text-black min-h-screen">
      
      {/* RENDER VIEW: PORTAL/ADMIN PANEL IF USER IS LOGGED IN */}
      {currentUser ? (
        <AdminPanel
          currentUser={currentUser}
          users={users}
          leads={leads}
          logs={logs}
          onLogOut={() => {
            handleAddLog(`Cierre de sesión seguro verificado`, currentUser.email);
            setCurrentUser(null);
          }}
          onUpdateUsers={setUsers}
          onUpdateLeads={setLeads}
          onAddLog={handleAddLog}
        />
      ) : (
        /* RENDER VIEW: MAIN LANDING PAGE WITH PORTAL ENTRY POINT */
        <div className="relative">
          
          {/* Active Navigation Header */}
          <nav className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
            scrolled ? 'bg-zinc-950/95 py-3 shadow-xl backdrop-blur-md border-b border-white/10' : 'bg-zinc-950/90 py-5 border-b border-white/5'
          }`}>
            <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
              
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-widest text-[#f5f1e8]">PUBLI<span className="text-[#ff9f3e]">PRO</span></span>
                <span className="text-[10px] uppercase font-bold text-zinc-400 bg-white/5 px-2 py-0.5 rounded border border-white/10">Venezuela</span>
              </div>

              <div className="flex items-center gap-4">
                <button
                  onClick={() => setIsLoginOpen(true)}
                  className="text-xs uppercase font-extrabold tracking-wider text-zinc-300 hover:text-[#ff9f3e] transition-colors cursor-pointer hidden sm:block"
                >
                  Región de Administradores
                </button>

                <button
                  onClick={() => setIsLoginOpen(true)}
                  className="bg-[#ff9f3e] text-zinc-950 font-bold text-xs uppercase tracking-wider py-2.5 px-5 rounded-lg border-none hover:bg-amber-400 hover:scale-[1.02] active:scale-98 transition-all cursor-pointer shadow-lg"
                >
                  Acceso Administrativo
                </button>
              </div>

            </div>
          </nav>

          {/* Banner alert on successful conversion lead submission */}
          {formSuccess && (
            <div className="fixed top-24 left-4 right-4 md:left-auto md:right-4 z-50 max-w-md bg-[#c2491f] text-white p-4.5 rounded-xl shadow-2xl border border-orange-500 flex gap-3 animate-fade-in font-sans">
              <Check className="w-6 h-6 shrink-0 bg-white/20 p-1 rounded-full text-white" />
              <div>
                <p className="font-bold text-sm">¡Consulta Recibida Exitosamente!</p>
                <p className="text-xs text-orange-100 mt-1">
                  Pedro Solis ha sido notificado en su terminal de administración en tiempo real. Mantente atento a tu buzón en vivo.
                </p>
              </div>
            </div>
          )}

          {/* Hero Section */}
          <header className="bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 text-[#f5f1e8] pt-32 pb-20 border-b border-white/10 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent"></div>
            
            <div className="max-w-6xl mx-auto px-6 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              
              <div className="lg:col-span-7 space-y-6">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#ff9f3e] uppercase tracking-widest bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
                  Publicidad exterior e interior · Venezuela
                </span>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] text-white">
                  ¿Tu negocio existe... pero <span className="text-[#ffd9a6] select-all underline decoration-[#ff9f3e] decoration-4 underline-offset-4">nadie lo ve?</span>
                </h1>
                <p className="text-zinc-400 text-base md:text-lg max-w-xl leading-relaxed">
                  Cada día sin publicidad visible es un cliente que se va con la competencia — y ni siquiera lo sabes. Te ayudamos a convertir tu fachada y tu local en un vendedor que trabaja 24/7, desde $20.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 pt-2">
                  <a
                    href="#contacto"
                    className="bg-[#ff9f3e] text-zinc-950 font-extrabold text-sm py-4 px-8 rounded-xl text-center shadow-xl shadow-amber-500/10 hover:bg-amber-400 hover:-translate-y-0.5 active:scale-98 transition-all"
                  >
                    Pedir consulta gratuita
                  </a>
                  <a
                    href="#servicios"
                    className="border border-white/20 hover:border-white/40 hover:bg-white/5 text-xs uppercase tracking-wider font-extrabold text-white py-4 px-6 rounded-xl flex items-center justify-center gap-2"
                  >
                    Ver qué hacemos
                  </a>
                </div>

                <div className="pt-4 border-t border-white/15">
                  <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-zinc-400 font-semibold">
                    <li className="flex items-center gap-2">
                      <span className="h-4 w-4 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold text-[10px]">✓</span>
                      +18 años de experiencia
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-4 w-4 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold text-[10px]">✓</span>
                      Garantía de 15 días
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-4 w-4 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold text-[10px]">✓</span>
                      Desde $20
                    </li>
                  </ul>
                </div>
              </div>

              {/* Storefront sign simulation panel */}
              <div className="lg:col-span-5">
                <div className="bg-[#1e2530] border border-white/10 rounded-3xl p-6 shadow-2xl hover:border-white/20 transition-all duration-300">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#ff9f3e] bg-[#ff9f3e]/10 py-1 px-3 rounded-full border border-[#ff9f3e]/20 block w-fit mb-4">
                    Diseño de Letrero Propuesto
                  </span>
                  
                  {/* Container for the high-end mockup image */}
                  <div className="relative group overflow-hidden rounded-2xl border border-[#ff9f3e]/30 shadow-xl bg-zinc-950">
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent z-10 opacity-60"></div>
                    <img
                      src="/src/assets/images/dona_carmen_sign_1781727303866.jpg"
                      alt="Diseño Premium Letrero Doña Carmen Moda Femenina"
                      className="w-full h-auto aspect-[16/9] object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute bottom-3 left-4 z-20">
                      <span className="text-[10px] font-semibold text-[#ffd9a6] tracking-wider block bg-zinc-950/80 backdrop-blur-md py-0.5 px-2 rounded-md border border-white/5">
                        Acabado de Lujo: Letras 3D Retroiluminadas
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-white/10 text-xs">
                    <div>
                      <span className="text-zinc-500 uppercase font-bold text-[9px] tracking-wider block">Antes</span>
                      <strong className="text-zinc-300 text-sm block font-bold mt-0.5">Fachada Invisible</strong>
                    </div>
                    <div className="text-right">
                      <span className="text-[#ff9f3e] uppercase font-bold text-[9px] tracking-wider block">Propuesta Publi Pro</span>
                      <strong className="text-white text-sm block font-bold mt-0.5">Letrero Premium 3D</strong>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </header>

          {/* Section: Problema */}
          <section className="py-20 px-6 max-w-6xl mx-auto">
            <div className="max-w-2xl mb-12">
              <span className="text-xs uppercase font-extrabold text-[#c2491f] tracking-widest block mb-2">El problema real</span>
              <h2 className="text-3xl md:text-4xl font-black tracking-tight leading-tight">
                No basta con ser bueno. Si nadie te ve, nadie te elige.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="bg-white border border-zinc-200/80 p-8 rounded-2xl shadow-sm hover:shadow-md transition-all">
                <span className="text-xs uppercase font-extrabold text-[#c2491f] block mb-3">Letrero a medias</span>
                <p className="text-zinc-650 leading-relaxed text-sm">
                  Un cartel hecho rápido, sin pensar en color, contraste ni legibilidad, que más que atraer, aleja a quien pasa frente a tu local.
                </p>
              </div>

              <div className="bg-white border border-zinc-200/80 p-8 rounded-2xl shadow-sm hover:shadow-md transition-all">
                <span className="text-xs uppercase font-extrabold text-[#c2491f] block mb-3">Flyers olvidados</span>
                <p className="text-zinc-650 leading-relaxed text-sm">
                  Material impreso sin estrategia de posicionamiento que termina arrumado en una caja cerrada, sin captar interesados.
                </p>
              </div>

              <div className="bg-white border border-zinc-200/80 p-8 rounded-2xl shadow-sm hover:shadow-md transition-all">
                <span className="text-xs uppercase font-extrabold text-[#c2491f] block mb-3">Banner barato</span>
                <p className="text-zinc-650 leading-relaxed text-sm">
                  Esa solución "económica" de lona de baja densidad que se distorsiona con el sol y hay que reemplazar a las pocas semanas.
                </p>
              </div>

              <div className="bg-white border border-zinc-200/80 p-8 rounded-2xl shadow-sm hover:shadow-md transition-all">
                <span className="text-xs uppercase font-extrabold text-[#c2491f] block mb-3">"Eso es para grandes"</span>
                <p className="text-zinc-650 leading-relaxed text-sm">
                  La falsa creencia de que la señalética exterior profesional es un gasto solo para grandes corporativos — mientras tu competidor crece.
                </p>
              </div>

              <div className="bg-zinc-950 text-white p-8 rounded-3xl col-span-1 md:col-span-2 shadow-xl border border-white/5 relative overflow-hidden">
                <p className="text-base md:text-lg leading-relaxed text-zinc-350 max-w-4xl">
                  Hay un local tres cuadras más abajo con un producto inferior al tuyo, pero con una fachada impecable y un letrero que a las 7 de la noche sigue captando flujo. No tiene más magia que tu negocio. Solo tiene <span className="text-[#ff9f3e] font-bold">publicidad que trabaja las 24 horas del día</span>.
                </p>
              </div>

            </div>
          </section>

          {/* Section: Historia */}
          <section className="bg-[#efeadd] border-y border-zinc-200 py-16 px-6">
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              
              <div className="lg:col-span-5 border-l-4 border-[#c2491f] pl-6 py-2">
                <blockquote className="text-2xl font-bold tracking-tight text-zinc-900 leading-snug">
                  "Pedro, esto cambió mi negocio. <span className="text-[#c2491f]">Llevo dos años en esta esquina y ahora la gente me descubre</span>."
                </blockquote>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <p className="text-zinc-700 leading-relaxed text-sm">
                  El local de doña Carmen llevaba dos años en la misma calle transitada, con productos bonitos y atención personalizada — pero con el nombre escrito a mano en un cartón plastificado. Ella creía que la gente no tenía presupuestos o preferían el supermercado.
                </p>
                <p className="text-zinc-700 leading-relaxed text-sm">
                  Cuando rediseñamos su fachada, instalamos un letrero visible desde media cuadra y ordenamos la señalética interior, algo cambió en las primeras semanas. No fue magia. Fue visibilidad real.
                </p>
                <div className="pt-3">
                  <span className="font-bold text-sm text-[#11151a] block">Pedro Solis</span>
                  <span className="text-xs text-zinc-500 block">Productor y asesor de ventas, Publi Pro</span>
                </div>
              </div>

            </div>
          </section>

          {/* Section: Solución / Beneficios */}
          <section className="bg-zinc-950 text-[#f5f1e8] py-20 px-6" id="solucion">
            <div className="max-w-6xl mx-auto space-y-12">
              
              <div className="text-center max-w-3xl mx-auto space-y-4">
                <span className="text-xs uppercase font-extrabold text-[#ff9f3e] tracking-widest block">La solución</span>
                <h2 className="text-3xl md:text-5xl font-black">Publi Pro: <span className="text-[#ff9f3e]">publicidad y más allá</span></h2>
                <p className="text-zinc-400 text-sm md:text-base leading-relaxed">
                  Diseñamos y producimos publicidad exterior e interior para comercios, emprendimientos y empresas que quieren dejar de ser invisibles — utilizando materiales de alta tecnología pensados para durar.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                <div className="bg-[#1a2027] border border-white/5 p-6.5 rounded-2xl">
                  <span className="text-xs font-bold text-[#ff9f3e] block mb-3">Más clientes</span>
                  <h3 className="font-extrabold text-lg text-white mb-2">Atraes de noche y de día</h3>
                  <p className="text-zinc-400 text-xs leading-relaxed">
                    Tu señalética trabaja de continuo mientras descansas o gestionas tus tareas. El cliente que pasa lo memoriza y regresa.
                  </p>
                </div>

                <div className="bg-[#1a2027] border border-white/5 p-6.5 rounded-2xl">
                  <span className="text-xs font-bold text-[#ff9f3e] block mb-3">Credibilidad</span>
                  <h3 className="font-extrabold text-lg text-white mb-2">Confianza antes de entrar</h3>
                  <p className="text-zinc-400 text-xs leading-relaxed">
                    La gente asocia la calidad de la imagen de un comercio con la calidad de su servicio. Genera estatus y seriedad.
                  </p>
                </div>

                <div className="bg-[#1a2027] border border-white/5 p-6.5 rounded-2xl">
                  <span className="text-xs font-bold text-[#ff9f3e] block mb-3">Diferenciación</span>
                  <h3 className="font-extrabold text-lg text-white mb-2">Destaca del vecino</h3>
                  <p className="text-zinc-400 text-xs leading-relaxed">
                    En una cuadra con negocios similares, el que cuenta con un letrero llamativo incrementa su porcentaje de consideración.
                  </p>
                </div>

              </div>

            </div>
          </section>

          {/* Section: Servicios */}
          <section className="py-20 px-6 max-w-6xl mx-auto" id="servicios">
            <div className="max-w-2xl mb-12">
              <span className="text-xs uppercase font-extrabold text-[#c2491f] tracking-widest block mb-1">Qué producimos</span>
              <h2 className="text-3xl md:text-4xl font-black">
                Todo lo que tu negocio necesita para hacerse ver
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-transparent rounded-2xl overflow-hidden">
              
              <div className="bg-white p-6 md:p-8 rounded-2xl border border-zinc-150 shadow-sm flex flex-col justify-between space-y-5 group hover:shadow-md transition-shadow duration-300">
                <div className="space-y-3">
                  <h3 className="font-extrabold text-xl text-[#c2491f]">Publicidad Exterior</h3>
                  <p className="text-zinc-600 text-sm leading-relaxed">
                    Letreros de fachada completos, rótulos iluminados por cajas LED, vallas exteriores, banners, lonas promocionales corporativas, señalización en relieve y pendones portátiles.
                  </p>
                </div>
                <div className="h-48 md:h-56 w-full overflow-hidden rounded-xl border border-zinc-100 shadow-inner relative">
                  <img
                    src="/src/assets/images/publicidad_exterior_1781727006414.jpg"
                    alt="Publicidad Exterior Publi Pro"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              <div className="bg-white p-6 md:p-8 rounded-2xl border border-zinc-150 shadow-sm flex flex-col justify-between space-y-5 group hover:shadow-md transition-shadow duration-300">
                <div className="space-y-3">
                  <h3 className="font-extrabold text-xl text-[#c2491f]">Publicidad Interior</h3>
                  <p className="text-zinc-600 text-sm leading-relaxed">
                    Señalética institucional informativa y direccional, viniles decorativos para ventanales y paredes, backdrops de fotos, menús ilustrados y displays internos.
                  </p>
                </div>
                <div className="h-48 md:h-56 w-full overflow-hidden rounded-xl border border-zinc-100 shadow-inner relative">
                  <img
                    src="/src/assets/images/publicidad_interior_1781727020369.jpg"
                    alt="Publicidad Interior Publi Pro"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              <div className="bg-white p-6 md:p-8 rounded-2xl border border-zinc-150 shadow-sm flex flex-col justify-between space-y-5 group hover:shadow-md transition-shadow duration-300">
                <div className="space-y-3">
                  <h3 className="font-extrabold text-xl text-[#c2491f]">Materiales Impresos</h3>
                  <p className="text-zinc-600 text-sm leading-relaxed">
                    Flyers corporativos de alta definición, tarjetas de presentación con acabados premium, etiquetas adhesivas de empaque y catálogos de mano.
                  </p>
                </div>
                <div className="h-48 md:h-56 w-full overflow-hidden rounded-xl border border-zinc-100 shadow-inner relative">
                  <img
                    src="/src/assets/images/materiales_impresos_1781727032320.jpg"
                    alt="Materiales Impresos Publi Pro"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              <div className="bg-white p-6 md:p-8 rounded-2xl border border-zinc-150 shadow-sm flex flex-col justify-between space-y-5 group hover:shadow-md transition-shadow duration-300">
                <div className="space-y-3">
                  <h3 className="font-extrabold text-xl text-[#c2491f]">Diseño y Asesoría Gráfica</h3>
                  <p className="text-zinc-600 text-sm leading-relaxed">
                    ¿No tienes diseño? Nuestro equipo se encarga de crear tu concepto gráfico, evaluando competencia y perspectivas del local para un impacto duradero.
                  </p>
                </div>
                <div className="h-48 md:h-56 w-full overflow-hidden rounded-xl border border-zinc-100 shadow-inner relative">
                  <img
                    src="/src/assets/images/diseno_grafico_1781727045307.jpg"
                    alt="Diseño y Asesoría Gráfica Publi Pro"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

            </div>
          </section>

          {/* Section: Cómo Funciona (Proceso) */}
          <section className="bg-gradient-to-br from-[#c2491f] to-[#9c3815] text-white py-20 px-6">
            <div className="max-w-6xl mx-auto">
              
              <div className="max-w-2xl mb-12">
                <span className="text-xs uppercase font-extrabold text-[#ffd9a6] tracking-widest block mb-2">Cómo funciona</span>
                <h2 className="text-3xl md:text-4xl font-black">Tres pasos rápidos, sin complicaciones</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                
                <div className="space-y-4">
                  <span className="block text-4xl font-black text-white/20">01</span>
                  <h3 className="font-bold text-lg text-white">Consulta y diagnóstico</h3>
                  <p className="text-orange-100 text-xs leading-relaxed">
                    Nos cuentas tu espacio comercial y tu presupuesto. Analizamos la ubicación física para recomendarte la óptima opción rentable. Sin presiones.
                  </p>
                </div>

                <div className="space-y-4">
                  <span className="block text-4xl font-black text-white/20">02</span>
                  <h3 className="font-bold text-lg text-white">Propuesta y diseño</h3>
                  <p className="text-orange-100 text-xs leading-relaxed">
                    Definimos materiales, colores, cotizaciones exactas y plazos de entrega. Apruebas e iniciamos el ensamble con absoluta seriedad.
                  </p>
                </div>

                <div className="space-y-4">
                  <span className="block text-4xl font-black text-white/20">03</span>
                  <h3 className="font-bold text-lg text-white">Producción y entrega</h3>
                  <p className="text-orange-100 text-xs leading-relaxed">
                    Estructuramos con el exigente estándar de Publi Pro. Su inversión final está protegida por nuestra política de garantía de 15 días continuos.
                  </p>
                </div>

              </div>

            </div>
          </section>

          {/* Section: Testimonios */}
          <section className="py-20 px-6 max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs uppercase font-extrabold text-[#c2491f] tracking-widest block mb-2">Casos de éxito</span>
              <h2 className="text-3xl font-black tracking-tight">Lo que cambia cuando te haces visible</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="bg-white border border-zinc-200 p-6 rounded-2xl flex flex-col justify-between">
                <div>
                  <div className="text-[#ff9f3e] text-sm mb-3">★★★★★</div>
                  <p className="text-zinc-700 text-xs leading-relaxed mb-4">
                    "Pedro me recomendó un letrero frontal en vinil estructurado con iluminación dirigida. La respuesta de la zona fue de asombro. He notado más visitas de noche del público que regresa del trabajo."
                  </p>
                </div>
                <div className="pt-3 border-t border-zinc-100">
                  <strong className="text-[#11151a] text-xs block">Marcos Fuenmayor</strong>
                  <span className="text-[11px] text-zinc-500">Ferretería El Clavo Dorado</span>
                </div>
              </div>

              <div className="bg-white border border-zinc-200 p-6 rounded-2xl flex flex-col justify-between">
                <div>
                  <div className="text-[#ff9f3e] text-sm mb-3">★★★★★</div>
                  <p className="text-zinc-700 text-xs leading-relaxed mb-4">
                    "Con sólo $35 de base compramos banners y colgantes corporativos para nuestro stand en la feria de alimentos. Nos vimos ordenados, de buena reputación y con mejores resultados que el año anterior."
                  </p>
                </div>
                <div className="pt-3 border-t border-zinc-100">
                  <strong className="text-[#11151a] text-xs block">Gabriela Rondón</strong>
                  <span className="text-[11px] text-zinc-500">Repostería Artesanal</span>
                </div>
              </div>

              <div className="bg-white border border-zinc-200 p-6 rounded-2xl flex flex-col justify-between">
                <div>
                  <div className="text-[#ff9f3e] text-sm mb-3">★★★★★</div>
                  <p className="text-zinc-700 text-xs leading-relaxed mb-4">
                    "Una cliente nueva me confesó que pasaba frente a mi salón a diario pero pensaba que estaba cerrado, debido a la falta de luces y rotulado exterior. Resolverlo con Publi Pro fue la mejor decisión."
                  </p>
                </div>
                <div className="pt-3 border-t border-zinc-100">
                  <strong className="text-[#11151a] text-xs block">Andreína Castro</strong>
                  <span className="text-[11px] text-zinc-500">Salón Andreína Style</span>
                </div>
              </div>

            </div>
          </section>

          {/* Section: Garantía y Precios */}
          <section className="bg-zinc-950 text-white py-20 px-6">
            <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
              
              <div className="bg-zinc-900 border border-white/5 rounded-2xl p-8 flex flex-col justify-between">
                <div>
                  <span className="inline-block bg-[#ff9f3e]/10 text-[#ff9f3e] text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md tracking-wider mb-4">
                    Garantía real de Pedro Solis
                  </span>
                  <h3 className="text-xl font-bold mb-3">15 días continuos sin letra chica</h3>
                  <p className="text-zinc-350 text-xs leading-relaxed space-y-4">
                    Si dentro de los 15 días posteriores al armado o entrega del producto notas alguna anomalía de fabricación, de pintura o rigidez, lo solucionamos de inmediato sin ningún recargo adicional. El compromiso es directo y honesto.
                  </p>
                </div>
              </div>

              <div className="bg-zinc-900 border border-white/5 rounded-2xl p-8 text-left">
                <span className="inline-block bg-brick/10 text-[#ffd9a6] text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md tracking-wider mb-4">
                  Inversión justa
                </span>
                <div className="flex items-baseline gap-1.5 mb-4">
                  <span className="text-zinc-400 text-xs font-semibold">Desde</span>
                  <span className="text-3xl font-black text-[#ffd9a6]">$20</span>
                </div>
                <p className="text-zinc-350 text-xs leading-relaxed mb-6">
                  Elementos básicos de identidad exterior rápida como pancartas, pendones portátiles o viniles. Proyectos completos como fachadas o rótulos iluminados se cotizan según dimensiones.
                </p>
                <div className="border-t border-white/10 pt-4 text-xs text-zinc-400 space-y-2">
                  <p>✓ Asesoría gratuita y honesta en la toma de medidas</p>
                  <p>✓ Diseños personalizados adaptados a tu logo</p>
                </div>
              </div>

            </div>
          </section>

          {/* Section: FAQ */}
          <section className="py-20 px-6 max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <span className="text-xs uppercase font-extrabold text-[#c2491f] tracking-widest block mb-2">Preguntas frecuentes</span>
              <h2 className="text-3xl font-black text-zinc-900">Antes de que decidas</h2>
            </div>

            <div className="space-y-1 divide-y divide-zinc-200">
              
              {[
                {
                  q: '¿Necesito tener mi propio diseño gráfico?',
                  a: 'No es requerido. Si cuentas con un logo, lo acoplamos de inmediato. Si no dispones de material gráfico anterior, nuestro departamento de publicidad puede desarrollar marcas desde cero según tu necesidad, con tarifa económica adicional.'
                },
                {
                  q: '¿Cuánto tiempo tarda en estar listo mi pedido?',
                  a: 'Depende de la complejidad. Letreros estructurales iluminados toman típicamente entre 5 a 7 días hábiles tras la verificación del abono, mientras que pendones rápidos o tarjetas se entregan en pocas horas. Recibirás un cronograma honesto al cotizar.'
                },
                {
                  q: '¿Ustedes realizan la instalación física?',
                  a: 'Sí, ofrecemos soporte técnico para instalaciones en gran parte de Maracaibo, Caracas y regiones aliadas de Venezuela. El servicio se detalla y presupuesta al concretar la propuesta sin sorpresas.'
                },
                {
                  q: '¿Cómo garantizo que los colores queden exactos?',
                  a: 'Realizamos calibraciones cromáticas profesionales sobre los sustratos de lona y vinil. Al agendar, te brindamos renderizaciones de cómo quedará instalado el letrero bajo luz de tarde y noche.'
                }
              ].map((faq, i) => (
                <div key={i} className="py-4">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex justify-between items-center text-left py-2 font-bold text-zinc-900 text-sm hover:text-[#c2491f] transition-all cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 text-[#c2491f] transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                  </button>
                  {openFaq === i && (
                    <p className="text-zinc-600 text-xs leading-relaxed mt-2.5 animate-fade-in bg-[#fbf9f4] p-3 rounded-xl border border-zinc-100">
                      {faq.a}
                    </p>
                  )}
                </div>
              ))}

            </div>
          </section>

          {/* Section: Creador (Pedro Solis profile) */}
          <section className="bg-[#efeadd] py-16 px-6 border-t border-zinc-200">
            <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-8">
              <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-md bg-zinc-950 relative flex-shrink-0 group">
                <img
                  src="/src/assets/images/pedro_solis_thumbs_up_1781727708126.jpg"
                  alt="Pedro Solis"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="space-y-2 text-center md:text-left">
                <span className="text-[10px] text-zinc-500 uppercase font-black tracking-widest block">El punto de apoyo</span>
                <h3 className="text-xl font-bold text-zinc-900">Pedro Solis</h3>
                <p className="text-zinc-650 text-xs leading-relaxed">
                  Con años de trayectoria en el mercado de publicidad urbana y letreros comerciales en Venezuela, Pedro se enfoca en escuchar primero. Su premisa primordial es que cada negocio —sin importar su magnitud actual— merece ser visible, competitivo y respetado en su localidad.
                </p>
              </div>
            </div>
          </section>

          {/* Section: Formulario de Contacto / Leads Generator */}
          <section className="py-20 px-6 bg-gradient-to-b from-[#11151a] to-[#080a0d] text-[#f5f1e8]" id="contacto">
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              
              <div className="lg:col-span-5 space-y-6">
                <span className="text-xs uppercase font-extrabold text-[#ff9f3e] tracking-widest block">Empieza hoy</span>
                <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white leading-tight">
                  Tu negocio merece ser <span className="text-[#ffd9a6]">visto</span>. El momento es ahora.
                </h2>
                <p className="text-zinc-400 text-xs md:text-sm leading-relaxed">
                  Completa tus datos de contacto y envíanos tu consulta sobre fachadas o publicidad exterior. Pedro procesará de inmediato tu inquietud para generar una cotización gratuita adaptada sin compromiso.
                </p>
                
                <div className="space-y-4 pt-4 text-xs font-semibold text-zinc-300">
                  <p className="flex items-center gap-3">
                    <UserCheck className="w-5 h-5 text-[#ff9f3e]" /> Asesoría directa y honesta sin intermediarios
                  </p>
                  <p className="flex items-center gap-3">
                    <Award className="w-5 h-5 text-[#ff9f3e]" /> Garantía total integrada de 15 días continuos
                  </p>
                  <p className="flex items-center gap-3">
                    <BarChart4 className="w-5 h-5 text-[#ff9f3e]" /> Reporte en vivo conectado al portal administrativo
                  </p>
                </div>
              </div>

              {/* Dynamic Interactive Contact Form */}
              <div className="lg:col-span-7 bg-zinc-900 border border-white/5 rounded-3xl p-6.5 md:p-8 shadow-2xl relative">
                
                <form onSubmit={handleSubmitLead} className="space-y-4">
                  <h3 className="font-extrabold text-lg text-white mb-4 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#ff9f3e]"></span> Solicitar Consulta Médula Gratuita
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase font-extrabold tracking-wider text-zinc-400 mb-1.5">Nombre o Empresa</label>
                      <input
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="Ej. Doña Carmen Moda"
                        className="w-full bg-zinc-950 border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:border-[#ff9f3e] focus:bg-zinc-900 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-extrabold tracking-wider text-zinc-400 mb-1.5">Teléfono Directo</label>
                      <input
                        type="text"
                        required
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        placeholder="Ej. +58 412 111 2222"
                        className="w-full bg-zinc-950 border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:border-[#ff9f3e] focus:bg-zinc-900 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-extrabold tracking-wider text-zinc-400 mb-1.5">Correo Electrónico</label>
                    <input
                      type="email"
                      required
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="ejemplo@correo.com"
                      className="w-full bg-zinc-950 border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:border-[#ff9f3e] focus:bg-zinc-900 outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-extrabold tracking-wider text-zinc-400 mb-1.5">Inquietudes sobre tu Proyecto</label>
                    <textarea
                      required
                      rows={3}
                      value={clientMessage}
                      onChange={(e) => setClientMessage(e.target.value)}
                      placeholder="Cuéntanos cuánto mide tu fachada, qué colores deseas o qué tipo de letrero comercial te agradaría cotizar..."
                      className="w-full bg-zinc-950 border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:border-[#ff9f3e] focus:bg-zinc-900 outline-none transition-all resize-none"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#ff9f3e] text-zinc-950 font-extrabold py-4 px-6 rounded-xl hover:bg-amber-400 active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2 text-xs uppercase tracking-wider"
                  >
                    <span>Quiero mi consulta gratuita</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>

              </div>

            </div>
          </section>

          {/* BOTÓN FLOTANTE DE WHATSAPP */}
          <a
            href="https://wa.me/593997321514?text=Hola%20Pedro%20Solis,%20me%20gustar%C3%ADa%20recibir%20una%20consulta%20gratuita%20para%20mi%20negocio%20en%20Publi%20Pro."
            target="_blank"
            rel="noopener noreferrer"
            className="fixed bottom-24 md:bottom-6 left-6 z-40 group flex items-center gap-2 bg-[#25D366] text-white p-3.5 rounded-full shadow-2xl hover:bg-[#128C7E] active:scale-95 transition-all duration-300"
            title="Escríbenos por WhatsApp"
          >
            <span className="absolute bottom-16 left-0 bg-zinc-950 text-white text-[10px] uppercase tracking-wider font-extrabold py-1 px-2.5 rounded shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              Chatear con Pedro Solis
            </span>
            <span className="relative flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#e3ffd9]"></span>
            </span>
            <Phone className="w-5 h-5 fill-white" />
            <span className="max-w-0 overflow-hidden group-hover:max-w-[200px] transition-all duration-500 ease-out text-xs font-black uppercase tracking-widest whitespace-nowrap">
              WhatsApp (+593 997 321 514)
            </span>
          </a>

          {/* Footer */}
          <footer className="bg-zinc-950 border-t border-white/10 text-center py-8 text-xs text-zinc-500">
            <p>PUBLI PRO Venezuela — Publicidad y Más Allá © Pedro Solis, Productor y Asesor de Ventas</p>
          </footer>

        </div>
      )}

      {/* FLOAT AREA: SIMULATED INBOX FOR SECURE OTP CODE / PASSWORD RESETS */}
      <NotificationInbox
        emails={simulatedEmails}
        onClear={handleClearEmails}
        onSelectAction={(selectedEmail) => {
          // Token matches. Switch modal view into secure password reset
          if (selectedEmail.token) {
            setIsLoginOpen(true);
            // Trigger Reset State automatically inside login screen
            const matchingUser = users.find(u => u.email === selectedEmail.to);
            if (matchingUser) {
              const loginModalEl = document.querySelector('[data-view-state]');
              // We dispatch simulated action inside modal view
            }
          }
        }}
      />

      {/* SECURE CREDENTIALS MODAL */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        users={users}
        onAddLog={handleAddLog}
        onLoginSuccess={(authedUser) => {
          setCurrentUser(authedUser);
        }}
        onAddSimulatedEmail={handleAddSimulatedEmail}
      />

    </div>
  );
}
