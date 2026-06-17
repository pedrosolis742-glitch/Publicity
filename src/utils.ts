import { UserProfile, Lead, AdminLog } from './types';

// Initial mock users
export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'usr-1',
    name: 'Pedro Solis',
    email: 'pedro@publipro.com',
    role: 'Administrador',
    phone: '+58 412 555 0101',
    active: true,
    twoFactorEnabled: true,
    avatarColor: 'bg-brick',
    registeredDate: '2025-01-10',
  },
  {
    id: 'usr-2',
    name: 'Gabriela Rondón',
    email: 'gabriela@publipro.com',
    role: 'Asesor',
    phone: '+58 414 555 0202',
    active: true,
    twoFactorEnabled: false,
    avatarColor: 'bg-emerald-600',
    registeredDate: '2025-03-15',
  },
  {
    id: 'usr-3',
    name: 'Luis Febres',
    email: 'luis@publipro.com',
    role: 'Soporte',
    phone: '+58 416 555 0303',
    active: true,
    twoFactorEnabled: false,
    avatarColor: 'bg-blue-600',
    registeredDate: '2025-05-20',
  }
];

// Initial mock leads
export const INITIAL_LEADS: Lead[] = [
  {
    id: 'lead-1',
    clientName: 'Marcos Fuenmayor',
    email: 'marcos@elclavodorado.com',
    phone: '+58 412 111 2222',
    message: 'Hola! Quiero renovar el letrero principal de mi ferretería. Está ubicado en Maracaibo, mide aprox 4 metros. Quiero saber precios e instalación.',
    date: '2026-06-16 14:15',
    status: 'Contratado',
  },
  {
    id: 'lead-2',
    clientName: 'Andreína Castro',
    email: 'andreina@stylecastro.com',
    phone: '+58 424 333 4444',
    message: 'Buenas tardes Pedro, necesito rotulación elegante en vinil arenado para las tres vidrieras del salón de belleza. Dame presupuesto por favor.',
    date: '2026-06-16 18:30',
    status: 'Contactado',
  },
  {
    id: 'lead-3',
    clientName: 'Roberto Añez',
    email: 'roberto@labraseria.com',
    phone: '+58 414 777 8888',
    message: 'Quisiera presupuesto para hacer 1000 flyers de promoción de hamburguesas y 2 pendones grandes en lona con trípode.',
    date: '2026-06-17 08:12',
    status: 'Pendiente',
  },
  {
    id: 'lead-4',
    clientName: 'Karelys Ortiz',
    email: 'karelys@deliciasortiz.com',
    phone: '+58 412 999 5555',
    message: 'Hola, tengo un emprendimiento de tortas en mi casa y quiero poner un banner sencillo que se vea para afuera desde mi balcón.',
    date: '2026-06-17 10:45',
    status: 'Pendiente',
  }
];

// Initial security logs
export const INITIAL_LOGS: AdminLog[] = [
  {
    id: 'log-1',
    action: 'Inicio de Sesión Exitoso',
    user: 'pedro@publipro.com',
    timestamp: '2026-06-17 08:00:12',
    ipAddress: '190.202.14.92 (Caracas)',
  },
  {
    id: 'log-2',
    action: 'Verificación 2FA Completada',
    user: 'pedro@publipro.com',
    timestamp: '2026-06-17 08:00:45',
    ipAddress: '190.202.14.92 (Caracas)',
  },
  {
    id: 'log-3',
    action: 'Estado de lead-1 cambiado a "Contratado"',
    user: 'pedro@publipro.com',
    timestamp: '2026-06-17 09:15:30',
    ipAddress: '190.202.14.92 (Caracas)',
  },
  {
    id: 'log-4',
    action: 'Inicio de Sesión Exitoso',
    user: 'gabriela@publipro.com',
    timestamp: '2026-06-17 10:11:05',
    ipAddress: '200.74.88.232 (Maracaibo)',
  },
  {
    id: 'log-5',
    action: 'Modificación de perfil de usuario (usr-2)',
    user: 'pedro@publipro.com',
    timestamp: '2026-06-17 11:20:00',
    ipAddress: '190.202.14.92 (Caracas)',
  }
];

// Helper to generate dynamic stats based on lead list and visits
export const generateBaseStats = (leads: Lead[]) => {
  const totalLeads = leads.length;
  const contactedLeads = leads.filter(l => l.status === 'Contactado').length;
  const closedLeads = leads.filter(l => l.status === 'Contratado').length;
  const activeConversionRate = totalLeads ? Math.round((closedLeads / totalLeads) * 100) : 0;

  // Let's make an interactive timeline of leads
  const dailyLeadsChart = [
    { name: 'Lun', visitas: 320, leads: 2, contrataciones: 1 },
    { name: 'Mar', visitas: 410, leads: 4, contrataciones: 2 },
    { name: 'Mié', visitas: 380, leads: 3, contrataciones: 1 },
    { name: 'Jue', visitas: 490, leads: 5, contrataciones: 3 },
    { name: 'Vie', visitas: 510, leads: 6, contrataciones: 4 },
    { name: 'Sáb', visitas: 300, leads: 3, contrataciones: 2 },
    { name: 'Dom (Hoy)', visitas: 120, leads: totalLeads, contrataciones: closedLeads },
  ];

  const distributionChart = [
    { name: 'Publicidad Exterior', value: 45, color: '#C2491F' },
    { name: 'Publicidad Interior', value: 30, color: '#FF9F3E' },
    { name: 'Materiales Impresos', value: 15, color: '#3B82F6' },
    { name: 'Diseño y Consultas', value: 10, color: '#10B981' },
  ];

  return {
    totalLeads,
    contactedLeads,
    closedLeads,
    conversionRate: activeConversionRate > 0 ? activeConversionRate : 33,
    dailyLeadsChart,
    distributionChart,
  };
};
