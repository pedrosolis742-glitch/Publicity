import React, { useState } from 'react';
import { Mail, Smartphone, Trash2, X, ChevronDown, ChevronUp, Clock, Copy, Check } from 'lucide-react';
import { SimulatedEmail } from '../types';

interface NotificationInboxProps {
  emails: SimulatedEmail[];
  onClear: () => void;
  onSelectAction?: (email: SimulatedEmail) => void;
}

export const NotificationInbox: React.FC<NotificationInboxProps> = ({
  emails,
  onClear,
  onSelectAction,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const unreadCount = emails.length;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm w-full font-sans">
      <div className="bg-night-light border border-amber-brand/30 rounded-xl shadow-2xl overflow-hidden transition-all duration-300">
        {/* Header */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between p-3.5 bg-neutral-900 border-b border-amber-brand/20 text-white cursor-pointer hover:bg-neutral-850 transition-colors"
        >
          <div className="flex items-center gap-2">
            <div className="relative">
              <Mail className="w-5 h-5 text-amber-brand animate-pulse" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-brick text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </div>
            <div className="text-left">
              <span className="font-bold text-xs uppercase tracking-wider block">Buzón de Simulación</span>
              <span className="text-[10px] text-zinc-400 block">Correos de Recuperación y 2FA</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onClear();
                }}
                className="p-1 text-zinc-400 hover:text-red-400 rounded transition-colors"
                title="Limpiar correo"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            {isOpen ? <ChevronDown className="w-4 h-4 text-zinc-400" /> : <ChevronUp className="w-4 h-4 text-zinc-400" />}
          </div>
        </button>

        {/* Content Panel */}
        {isOpen && (
          <div className="max-h-[340px] overflow-y-auto bg-zinc-950 p-3 flex flex-col gap-3">
            {emails.length === 0 ? (
              <div className="py-8 text-center text-zinc-500 text-xs">
                <Mail className="w-8 h-8 text-zinc-650 mx-auto mb-2 opacity-50" />
                Ningún correo enviado todavía.<br />
                Prueba el flujo de "Olvidé mi contraseña" o inicia sesión para recibir un código de verificación 2FA.
              </div>
            ) : (
              [...emails].reverse().map((email) => (
                <div
                  key={email.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 hover:border-zinc-700 transition-all flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex gap-1.5 items-center">
                      <div className="p-1 rounded bg-amber-brand/10 text-amber-brand">
                        {email.subject.includes('2FA') ? (
                          <Smartphone className="w-3.5 h-3.5" />
                        ) : (
                          <Mail className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <div className="text-[11px] font-semibold text-zinc-300 truncate max-w-[210px]">
                        {email.subject}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-[9px] text-zinc-500">
                      <Clock className="w-2.5 h-2.5" />
                      <span>{email.timestamp}</span>
                    </div>
                  </div>

                  <div className="text-[11px] text-zinc-400 whitespace-pre-wrap leading-relaxed bg-zinc-950 p-2 rounded border border-zinc-900">
                    {email.body}
                  </div>

                  {/* Actions based on email type */}
                  {email.code && (
                    <div className="flex items-center justify-between bg-amber-brand/5 border border-amber-brand/10 px-2.5 py-1.5 rounded">
                      <span className="text-[10px] text-amber-brand font-medium">Código 2FA:</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-white tracking-widest">{email.code}</span>
                        <button
                          onClick={() => copyToClipboard(email.code || '', email.id)}
                          className="p-1 hover:bg-white/5 rounded text-zinc-400 hover:text-white transition-all"
                          title="Copiar código"
                        >
                          {copiedId === email.id ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {email.token && onSelectAction && (
                    <button
                      onClick={() => onSelectAction(email)}
                      className="w-full mt-1 bg-brick text-white text-[11px] font-bold py-1.5 px-3 rounded hover:bg-brick-deep active:scale-98 transition-all text-center cursor-pointer"
                    >
                      Restablecer Contraseña desde este enlace
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
