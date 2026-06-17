export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'Administrador' | 'Asesor' | 'Soporte';
  phone: string;
  active: boolean;
  twoFactorEnabled: boolean;
  avatarColor: string;
  registeredDate: string;
}

export interface Lead {
  id: string;
  clientName: string;
  email: string;
  phone: string;
  message: string;
  date: string;
  status: 'Pendiente' | 'Contactado' | 'Contratado';
}

export interface AdminLog {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  ipAddress: string;
}

export interface SimulatedEmail {
  id: string;
  to: string;
  subject: string;
  body: string;
  code?: string;
  token?: string;
  timestamp: string;
}
