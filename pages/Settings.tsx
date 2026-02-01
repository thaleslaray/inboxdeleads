import React, { useState } from 'react';
import { User, Bell, Sliders, Shield, LogOut, Save } from 'lucide-react';

const Settings: React.FC = () => {
  const [sensitivity, setSensitivity] = useState(75);
  const [notifications, setNotifications] = useState({
    hotLeads: true,
    dailyReport: false,
    marketing: false
  });

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Configurações</h1>
            <p className="text-sm text-slate-500 mt-1">Gerencie sua conta e ajuste o comportamento da IA.</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium text-sm shadow-sm transition-colors">
            <Save size={18} />
            Salvar Alterações
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-8 md:px-8">
        <div className="max-w-3xl mx-auto space-y-8">
          
          {/* Profile Section */}
          <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50 flex items-center gap-2">
              <User size={18} className="text-slate-500" />
              <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Perfil</h2>
            </div>
            <div className="p-6 flex items-start gap-6">
              <img 
                src="https://picsum.photos/100/100" 
                alt="Profile" 
                className="size-20 rounded-full object-cover border-2 border-white shadow-md"
              />
              <div className="flex-1 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Nome Completo</label>
                        <input type="text" defaultValue="Ricardo Oliveira" className="w-full rounded-lg border-slate-300 text-sm focus:ring-primary-600 focus:border-primary-600" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                        <input type="email" defaultValue="ricardo@techflow.com" className="w-full rounded-lg border-slate-300 text-sm focus:ring-primary-600 focus:border-primary-600 bg-slate-50" readOnly />
                    </div>
                </div>
                <button className="text-red-600 text-sm font-medium flex items-center gap-1 hover:text-red-700">
                    <LogOut size={16} />
                    Sair da conta
                </button>
              </div>
            </div>
          </section>

          {/* AI Settings Section */}
          <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50 flex items-center gap-2">
              <Sliders size={18} className="text-slate-500" />
              <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Modelo de Classificação</h2>
            </div>
            <div className="p-6">
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-medium text-slate-900">Sensibilidade de "Quente"</label>
                    <span className="text-xs font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-600">{sensitivity}%</span>
                </div>
                <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={sensitivity} 
                    onChange={(e) => setSensitivity(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                />
                <div className="flex justify-between mt-2 text-xs text-slate-400">
                    <span>Conservador</span>
                    <span>Agressivo</span>
                </div>
                <p className="mt-3 text-sm text-slate-500 leading-relaxed">
                    Um valor mais alto classificará mais leads como <strong>Quente</strong>, mas pode aumentar falsos positivos. 
                    Um valor mais baixo garante que apenas leads com intenção de compra explícita sejam marcados.
                </p>
              </div>
            </div>
          </section>

          {/* Notifications Section */}
          <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50 flex items-center gap-2">
              <Bell size={18} className="text-slate-500" />
              <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Notificações</h2>
            </div>
            <div className="divide-y divide-slate-100">
                <div className="p-4 px-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div>
                        <p className="text-sm font-medium text-slate-900">Alerta de Lead Quente</p>
                        <p className="text-xs text-slate-500">Notificar no navegador imediatamente quando chegar um lead de alta prioridade.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={notifications.hotLeads}
                            onChange={() => setNotifications({...notifications, hotLeads: !notifications.hotLeads})}
                        />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                    </label>
                </div>
                
                <div className="p-4 px-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div>
                        <p className="text-sm font-medium text-slate-900">Resumo Diário</p>
                        <p className="text-xs text-slate-500">Receber um e-mail às 08:00 com o resumo dos leads pendentes.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={notifications.dailyReport}
                            onChange={() => setNotifications({...notifications, dailyReport: !notifications.dailyReport})}
                        />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                    </label>
                </div>
            </div>
          </section>

          {/* Security (Mock) */}
           <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden opacity-80">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50 flex items-center gap-2">
              <Shield size={18} className="text-slate-500" />
              <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Segurança & API</h2>
            </div>
            <div className="p-6">
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3">
                    <div className="text-amber-600 mt-0.5">⚠️</div>
                    <div>
                        <h4 className="text-sm font-bold text-amber-800">Zona de Perigo</h4>
                        <p className="text-xs text-amber-700 mt-1">A rotação de chaves de API desconectará integrações ativas imediatamente.</p>
                    </div>
                </div>
            </div>
           </section>

        </div>
      </div>
    </div>
  );
};

export default Settings;