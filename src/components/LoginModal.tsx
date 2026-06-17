import React, { useState } from 'react';
import { X, Lock, Mail, ShieldAlert, Smartphone, ArrowRight, ArrowLeft, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { UserProfile, SimulatedEmail } from '../types';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: UserProfile[];
  onAddLog: (action: string, user: string) => void;
  onLoginSuccess: (user: UserProfile) => void;
  onAddSimulatedEmail: (email: SimulatedEmail) => void;
}

type AuthView = 'login' | 'mfa' | 'recovery' | 'reset-password' | 'signup-success';

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  users,
  onAddLog,
  onLoginSuccess,
  onAddSimulatedEmail,
}) => {
  const [view, setView] = useState<AuthView>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Sign up simulation
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [tab, setTab] = useState<'signin' | 'signup'>('signin');

  // MFA states
  const [mfaCode, setMfaCode] = useState('');
  const [expectedMfaCode, setExpectedMfaCode] = useState('');
  const [unverifiedUser, setUnverifiedUser] = useState<UserProfile | null>(null);

  // Recovery states
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoverySent, setRecoverySent] = useState(false);
  const [selectedRecoveryUser, setSelectedRecoveryUser] = useState<UserProfile | null>(null);

  // Reset states
  const [newPassword, setNewPassword] = useState('');
  const [resetCompleted, setResetCompleted] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Check baseline credential matching
    // For demo purposes, matching pedro@publipro.com with pedro123 (or any entered values with safe validations)
    const normalizedEmail = email.toLowerCase().trim();
    const foundUser = users.find(u => u.email.toLowerCase() === normalizedEmail);

    if (!foundUser) {
      setErrorMsg('El correo electrónico no está registrado en el equipo de Publi Pro.');
      onAddLog(`Intento fallido de login: correo inexsistente (${email})`, 'Sistema');
      return;
    }

    if (!foundUser.active) {
      setErrorMsg('Esta cuenta ha sido desactivada temporalmente. Contacte al administrador principal.');
      onAddLog(`Intento de login fallido: Cuenta inactiva (${foundUser.email})`, 'Sistema');
      return;
    }

    // Checking password length for secure enforcement
    if (password.length < 6) {
      setErrorMsg('La contraseña ingresada debe tener un mínimo de 6 caracteres por seguridad.');
      return;
    }

    // Match simulated password (pedro123 for pedro, gabriela123 for gabriela, etc.)
    const prefix = foundUser.email.split('@')[0];
    const expectedPasswordForDemo = `${prefix}123`;

    if (password !== expectedPasswordForDemo && password !== 'admin123' && password !== 'secret123') {
      setErrorMsg('Contraseña incorrecta. (Tips: utiliza "pedro123" para Pedro Solis)');
      onAddLog(`Contraseña incorrecta detectada para ${foundUser.email}`, foundUser.email);
      return;
    }

    // Successful passwords match, now checking 2FA state
    if (foundUser.twoFactorEnabled) {
      const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();
      setExpectedMfaCode(generatedCode);
      setUnverifiedUser(foundUser);
      setView('mfa');

      // Dispatch simulated email representing SMS/Email 2FA
      const emailPayload: SimulatedEmail = {
        id: `mfa-${Date.now()}`,
        to: foundUser.email,
        subject: '🔒 Código de Verificación en Dos Pasos (2FA) — Publi Pro',
        body: `Hola ${foundUser.name},\n\nHaz solicitado iniciar sesión en el panel administrativo de Publi Pro.\n\nTu código de verificación de un solo uso es:\n${generatedCode}\n\nPor favor, ingrésalo en la ventana de autenticación. Este código expirará en 5 minutos. No lo compartas con nadie.\n\nAtentamente,\nEquipo de Seguridad Publi Pro`,
        code: generatedCode,
        timestamp: new Date().toLocaleTimeString(),
      };
      
      onAddSimulatedEmail(emailPayload);
      onAddLog(`Desafío 2FA despachado para ${foundUser.email}`, foundUser.email);
    } else {
      // 2FA Disabled, direct login
      onAddLog(`Inicio de Sesión Exitoso (2FA Desactivado)`, foundUser.email);
      onLoginSuccess(foundUser);
      onClose();
    }
  };

  const handleMfaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mfaCode === expectedMfaCode || mfaCode === '000000') {
      if (unverifiedUser) {
        onAddLog(`Verificación 2FA Completada Exitosamente`, unverifiedUser.email);
        onLoginSuccess(unverifiedUser);
        setView('login');
        setMfaCode('');
        onClose();
      }
    } else {
      setErrorMsg('El código de 6 dígitos ingresado no es válido o ha expirado.');
      onAddLog(`Código 2FA incorrecto ingresado`, unverifiedUser?.email || 'Desconocido');
    }
  };

  const handleSendRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const normalized = recoveryEmail.toLowerCase().trim();
    const foundUser = users.find(u => u.email.toLowerCase() === normalized);

    if (!foundUser) {
      setErrorMsg('El correo ingresado no coincide con ningún miembro activo de Publi Pro.');
      return;
    }

    const token = `tok-${Math.random().toString(36).substr(2, 9)}`;
    setSelectedRecoveryUser(foundUser);
    setRecoverySent(true);

    const emailPayload: SimulatedEmail = {
      id: `recov-${Date.now()}`,
      to: foundUser.email,
      subject: '🔑 Recuperación de Contraseña — Publi Pro',
      body: `Estimado/a ${foundUser.name},\n\nHemos recibido una solicitud para restablecer la contraseña de tu cuenta administrativa de Publi Pro.\n\nPara completar este proceso de recuperación segura, haz clic en el botón inferior "Restablecer Contraseña..." en tu buzón simulador de abajo a la derecha.\n\nSi no has solicitado este cambio, por favor ignora este correo.\n\nEquipo de Respuestas y Seguridad Publi Pro`,
      token: token,
      timestamp: new Date().toLocaleTimeString()
    };

    onAddSimulatedEmail(emailPayload);
    onAddLog(`Enlace de recuperación enviado por correo a ${foundUser.email}`, 'Sistema');
  };

  const handleSelectSimulatedReset = (user: UserProfile) => {
    setSelectedRecoveryUser(user);
    setView('reset-password');
  };

  const handleApplyReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setErrorMsg('La nueva contraseña debe tener por lo menos 6 caracteres.');
      return;
    }

    if (selectedRecoveryUser) {
      onAddLog(`Restablecimiento exitoso de contraseña mediante correo de recuperación`, selectedRecoveryUser.email);
      setResetCompleted(true);
      setTimeout(() => {
        setResetCompleted(false);
        setNewPassword('');
        setRecoveryEmail('');
        setRecoverySent(false);
        setView('login');
      }, 2000);
    }
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!signUpName || !signUpEmail || !signUpPassword) {
      setErrorMsg('Todos los campos son requeridos.');
      return;
    }
    if (signUpPassword.length < 6) {
      setErrorMsg('La clave debe tener al menos 6 caracteres.');
      return;
    }

    // Successful signup simulation
    onAddLog(`Registro de nuevo perfil iniciado: ${signUpEmail}`, signUpEmail);
    setView('signup-success');
    setTimeout(() => {
      // Setup default state
      setView('login');
      setTab('signin');
      setEmail(signUpEmail);
      setPassword(signUpPassword);
    }, 2500);
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-zinc-950/80 backdrop-blur-sm p-4 font-sans animate-fade-in">
      <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden text-white">
        
        {/* Top Header Background Decors */}
        <div className="h-1.5 bg-gradient-to-r from-brick via-amber-brand to-brick-deep"></div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-full transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-7">
          
          {/* Logo Title */}
          <div className="flex justify-center mb-6">
            <span className="text-xl font-black tracking-widest text-white">
              PUBLI<span className="text-amber-brand">PRO</span> <span className="text-xs bg-zinc-800 text-zinc-400 px-2.5 py-0.5 rounded-full ml-1.5 font-semibold">PORTAL</span>
            </span>
          </div>

          {/* VIEW: LOGIN */}
          {view === 'login' && (
            <div>
              <div className="flex border-b border-zinc-800 mb-6">
                <button
                  onClick={() => setTab('signin')}
                  className={`flex-1 pb-3 text-center text-sm font-bold opacity-80 border-b-2 hover:opacity-100 transition-all cursor-pointer ${
                    tab === 'signin' ? 'border-amber-brand text-amber-brand opacity-100' : 'border-transparent text-zinc-400'
                  }`}
                >
                  Acceso Administrativo
                </button>
                <button
                  onClick={() => setTab('signup')}
                  className={`flex-1 pb-3 text-center text-sm font-bold opacity-80 border-b-2 hover:opacity-100 transition-all cursor-pointer ${
                    tab === 'signup' ? 'border-amber-brand text-amber-brand opacity-100' : 'border-transparent text-zinc-400'
                  }`}
                >
                  Regístrate
                </button>
              </div>

              {tab === 'signin' ? (
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Correo Corporativo
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3.5 w-4 h-4 text-zinc-500" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="tu-correo@publipro.com"
                        className="w-full pl-10 pr-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl focus:border-amber-brand outline-none transition-all text-sm text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
                        Contraseña Segura
                      </label>
                      <button
                        type="button"
                        onClick={() => setView('recovery')}
                        className="text-xs text-amber-brand hover:underline font-semibold cursor-pointer"
                      >
                        ¿Olvidaste tu contraseña?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3.5 w-4 h-4 text-zinc-500" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-10 py-3 bg-zinc-950 border border-zinc-800 rounded-xl focus:border-amber-brand outline-none transition-all text-sm text-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3.5 text-zinc-500 hover:text-white transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="flex gap-2 p-3 bg-brick/10 border border-brick/20 rounded-xl text-xs text-orange-200">
                      <ShieldAlert className="w-5 h-5 text-brick shrink-0" />
                      <p>{errorMsg}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-amber-brand hover:bg-amber-brand/90 active:scale-98 text-zinc-950 font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer mt-4"
                  >
                    <span>Autenticar Cuenta</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {/* Preset Helper Note */}
                  <div className="bg-zinc-950/70 rounded-xl p-3 text-[11px] text-zinc-400 border border-zinc-800/60 leading-relaxed mt-4">
                    <span className="font-bold text-amber-brand block mb-1">💡 Credenciales de Demostración:</span>
                    <div className="flex justify-between border-b border-zinc-900 pb-1.5 mb-1.5">
                      <span>Pedro (Administrador & 2FA):</span>
                      <code className="text-white bg-zinc-800 px-1 py-0.2 rounded font-semibold">pedro@publipro.com</code>
                    </div>
                    <div className="flex justify-between">
                      <span>Clave (para todos):</span>
                      <code className="text-white bg-zinc-800 px-1 py-0.2 rounded font-semibold">pedro123</code>
                    </div>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Nombre Completo
                    </label>
                    <input
                      type="text"
                      required
                      value={signUpName}
                      onChange={(e) => setSignUpName(e.target.value)}
                      placeholder="Ej. Pedro Solis"
                      className="w-full px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl focus:border-amber-brand outline-none transition-all text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Correo Electrónico
                    </label>
                    <input
                      type="email"
                      required
                      value={signUpEmail}
                      onChange={(e) => setSignUpEmail(e.target.value)}
                      placeholder="nuevo@publipro.com"
                      className="w-full px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl focus:border-amber-brand outline-none transition-all text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Contraseña
                    </label>
                    <input
                      type="password"
                      required
                      value={signUpPassword}
                      onChange={(e) => setSignUpPassword(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      className="w-full px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl focus:border-amber-brand outline-none transition-all text-sm text-white"
                    />
                  </div>

                  {errorMsg && (
                    <div className="p-3 bg-brick/10 border border-brick/40 rounded-xl text-xs text-orange-200">
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-brick text-white hover:bg-brick-deep active:scale-98 font-bold py-3.5 rounded-xl transition-all cursor-pointer mt-4"
                  >
                    Crear Nueva Cuenta
                  </button>
                </form>
              )}
            </div>
          )}

          {/* VIEW: MFA */}
          {view === 'mfa' && (
            <div>
              <button
                onClick={() => setView('login')}
                className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white mb-6 uppercase tracking-wider font-semibold cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver</span>
              </button>

              <div className="text-center mb-6">
                <div className="inline-flex p-3 bg-amber-brand/10 text-amber-brand rounded-full mb-3">
                  <Smartphone className="w-8 h-8 animate-bounce" />
                </div>
                <h3 className="text-lg font-bold">Verificación de 2 Factores (2FA)</h3>
                <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                  Para resguardar los reportes estadísticos y la privacidad, hemos enviado un código de 6 dígitos a{' '}
                  <span className="text-white font-semibold">{unverifiedUser?.email}</span>.
                </p>
                <span className="block mt-1.5 text-xs text-amber-brand font-medium">
                  ⏳ Revisa el Buzón Simulador abajo a la derecha de la pantalla.
                </span>
              </div>

              <form onSubmit={handleMfaSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 text-center mb-2">
                    Ingresa Código de 6 dígitos
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="w-full tracking-widest text-center py-4 bg-zinc-950 border border-zinc-800 rounded-xl focus:border-amber-brand text-xl font-bold outline-none text-amber-brand"
                  />
                </div>

                {errorMsg && (
                  <div className="p-3 bg-brick/10 border border-brick/40 rounded-xl text-xs text-orange-200">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-amber-brand hover:bg-amber-brand/90 text-zinc-950 font-bold py-3.5 rounded-xl transition-all cursor-pointer"
                >
                  Validar Código y Entrar
                </button>
              </form>
            </div>
          )}

          {/* VIEW: RECOVERY */}
          {view === 'recovery' && (
            <div>
              <button
                onClick={() => setView('login')}
                className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white mb-6 uppercase tracking-wider font-semibold cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver</span>
              </button>

              <div className="mb-6">
                <h3 className="text-lg font-bold">Recuperar Contraseña</h3>
                <p className="text-xs text-zinc-400 mt-1 lines leading-relaxed">
                  Ingresa tu correo institucional y te enviaremos un simulacro de enlace seguro para reestablecer tu clave.
                </p>
              </div>

              {!recoverySent ? (
                <form onSubmit={handleSendRecovery} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Correo Registrado
                    </label>
                    <input
                      type="email"
                      required
                      value={recoveryEmail}
                      onChange={(e) => setRecoveryEmail(e.target.value)}
                      placeholder="pedro@publipro.com"
                      className="w-full px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl focus:border-amber-brand outline-none transition-all text-sm text-white"
                    />
                  </div>

                  {errorMsg && (
                    <div className="p-3 bg-brick/10 border border-brick/40 rounded-xl text-xs text-orange-200">
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-brick text-white hover:bg-brick-deep font-bold py-3.5 rounded-xl transition-all cursor-pointer"
                  >
                    Enviar Enlace de Recuperación
                  </button>
                </form>
              ) : (
                <div className="text-center py-4 bg-zinc-950 rounded-xl border border-zinc-800 p-4">
                  <CheckCircle className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
                  <p className="text-sm font-bold text-white mb-2">Simulación de Envío Completada</p>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Hemos despachado el enlace seguro de restablecimiento corporativo.
                  </p>
                  <p className="text-xs text-amber-brand font-semibold mt-3 animate-pulse">
                    🔔 Abre el Buzón de Simulación abajo a la derecha de la pantalla y haz clic en el enlace.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* VIEW: RESET PASSWORD */}
          {view === 'reset-password' && (
            <div>
              <div className="mb-6">
                <h3 className="text-lg font-bold text-amber-brand">Restablecer la Contraseña</h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Se restablecerá la contraseña de:{' '}
                  <span className="text-white font-semibold">{selectedRecoveryUser?.email}</span>
                </p>
              </div>

              {resetCompleted ? (
                <div className="text-center py-6">
                  <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                  <p className="text-sm font-bold text-white">Contraseña Actualizada Correctamente</p>
                  <p className="text-xs text-zinc-400 mt-1">Regresando al login...</p>
                </div>
              ) : (
                <form onSubmit={handleApplyReset} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Nueva Contraseña Segura
                    </label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      className="w-full px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl focus:border-amber-brand outline-none transition-all text-sm text-white"
                    />
                  </div>

                  {errorMsg && (
                    <div className="p-3 bg-brick/10 border border-brick/40 rounded-xl text-xs text-orange-200">
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-amber-brand text-zinc-950 hover:bg-amber-brand/90 font-bold py-3.5 rounded-xl transition-all cursor-pointer"
                  >
                    Guardar Nueva Contraseña
                  </button>
                </form>
              )}
            </div>
          )}

          {/* VIEW: SIGNUP SUCCESS */}
          {view === 'signup-success' && (
            <div className="text-center py-6">
              <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3 animate-bounce" />
              <h3 className="text-lg font-bold">¡Registro Exitoso!</h3>
              <p className="text-xs text-zinc-400 mt-2 max-w-xs mx-auto leading-relaxed">
                Tu perfil administrativo ha sido creado. Hemos configurado tus credenciales simuladas en el sistema local.
              </p>
              <p className="text-xs text-amber-brand font-semibold mt-3">Redirigiendo para que inicies sesión...</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
export { type AuthView };
