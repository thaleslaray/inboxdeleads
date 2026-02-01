import React from 'react';
import { Lead, Priority, LeadStatus } from '../types';
import Badge from './Badge';
import { X, Mail, Phone, Globe, Bot, ThumbsUp, ThumbsDown, CheckCircle, Clock, Forward, ChevronDown } from 'lucide-react';

interface LeadDetailProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (id: string, status: LeadStatus) => void;
  onUpdatePriority: (id: string, priority: Priority) => void;
}

const LeadDetail: React.FC<LeadDetailProps> = ({ lead, isOpen, onClose, onUpdateStatus, onUpdatePriority }) => {
  if (!lead) return null;

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={onClose}
        />
      )}

      {/* Panel */}
      <aside 
        className={`fixed inset-y-0 right-0 z-50 w-full md:w-[540px] bg-white shadow-2xl transform transition-transform duration-300 ease-in-out border-l border-slate-200 flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header */}
        <header className="flex flex-col border-b border-slate-200 bg-white sticky top-0 z-10">
          <div className="flex items-center justify-between px-6 pt-5 pb-2">
            <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
              <span>Inbox / Leads</span>
            </div>
            <button 
              onClick={onClose}
              className="flex items-center justify-center size-8 rounded-lg hover:bg-slate-100 text-slate-700 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <div className="px-6 py-4 flex items-start gap-4">
            <div className="relative">
                <img 
                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(lead.name)}&background=random&size=128`} 
                    alt={lead.name}
                    className="rounded-full size-16 object-cover border border-slate-200"
                />
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h2 className="text-slate-900 text-xl font-bold leading-tight">{lead.name}</h2>
                <Badge priority={lead.priority} score={lead.confidenceScore} />
              </div>
              <p className="text-slate-500 text-sm mt-1">{lead.company}</p>
              <div className="flex items-center gap-3 mt-3 text-xs text-slate-500">
                <span className="flex items-center gap-1 text-primary-600 font-medium hover:underline cursor-pointer">
                   LinkedIn Profile
                </span>
                <span className="text-slate-300">|</span>
                <span>Recebido: {lead.timestamp.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto px-6 py-6 scrollbar-hide">
          <div className="flex flex-col gap-6">
            
            {/* Metadata */}
            <section className="grid grid-cols-2 gap-4">
              <div className="col-span-1 p-3 rounded-lg border border-slate-200 bg-slate-50">
                <p className="text-slate-500 text-xs font-medium mb-1">E-mail</p>
                <div className="flex items-center gap-2 group cursor-pointer">
                  <Mail size={14} className="text-slate-400" />
                  <p className="text-slate-900 text-sm truncate font-medium">{lead.email}</p>
                </div>
              </div>
              <div className="col-span-1 p-3 rounded-lg border border-slate-200 bg-slate-50">
                <p className="text-slate-500 text-xs font-medium mb-1">Telefone</p>
                <div className="flex items-center gap-2 group cursor-pointer">
                  <Phone size={14} className="text-slate-400" />
                  <p className="text-slate-900 text-sm truncate font-medium">{lead.phone || 'N/A'}</p>
                </div>
              </div>
              <div className="col-span-2 p-3 rounded-lg border border-slate-200 bg-slate-50 flex justify-between items-center">
                <div>
                  <p className="text-slate-500 text-xs font-medium mb-1">Origem do Lead</p>
                  <p className="text-slate-900 text-sm font-medium">{lead.source}</p>
                </div>
                <Globe size={18} className="text-slate-400" />
              </div>
            </section>

            {/* Message */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-slate-900 text-sm font-bold uppercase tracking-wider">Mensagem</h3>
              </div>
              <div className="relative bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <div className="absolute -top-2 left-6 w-4 h-4 bg-white border-t border-l border-slate-200 transform rotate-45"></div>
                <p className="text-slate-800 text-base leading-relaxed whitespace-pre-line relative z-10">
                  {lead.message}
                </p>
              </div>
            </section>

            {/* AI Feedback */}
            <section className="border-t border-b border-slate-100 py-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                    <Bot size={20} />
                  </div>
                  <div>
                    <p className="text-slate-900 text-sm font-semibold">Classificação correta?</p>
                    <p className="text-slate-500 text-xs">Ajude a IA a aprender com seu feedback.</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-green-50 hover:border-green-200 hover:text-green-700 transition-all text-sm font-medium text-slate-500">
                    <ThumbsUp size={16} />
                    Sim
                  </button>
                  <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 hover:text-red-700 transition-all text-sm font-medium text-slate-500">
                    <ThumbsDown size={16} />
                    Não
                  </button>
                </div>
              </div>
            </section>

            {/* Notes */}
            <section>
              <label className="block text-slate-900 text-sm font-bold uppercase tracking-wider mb-3">Notas Internas</label>
              <div className="relative">
                <textarea 
                  className="w-full rounded-lg border-slate-200 bg-slate-50 text-slate-900 text-sm p-3 focus:ring-2 focus:ring-primary-600 focus:border-transparent resize-none placeholder-slate-400"
                  placeholder="Adicione observações sobre este lead para o time..."
                  rows={4}
                ></textarea>
                <div className="absolute bottom-3 right-3 text-xs text-slate-400 pointer-events-none">Privado</div>
              </div>
            </section>
          </div>
        </main>

        {/* Footer Actions */}
        <footer className="border-t border-slate-200 p-6 bg-white sticky bottom-0 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <div className="flex flex-col gap-4">
            <div className="flex gap-3 w-full">
              {/* Status Re-classification Dropdown */}
              <div className="relative w-1/3">
                <select 
                    value={lead.priority}
                    onChange={(e) => onUpdatePriority(lead.id, e.target.value as Priority)}
                    className="w-full appearance-none rounded-lg border border-slate-300 bg-white text-slate-900 text-sm font-medium pl-3 pr-8 py-2.5 hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-600"
                >
                  <option value={Priority.HOT}>🔥 Quente</option>
                  <option value={Priority.WARM}>🌤️ Morno</option>
                  <option value={Priority.COLD}>❄️ Frio</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                  <ChevronDown size={16} />
                </div>
              </div>
              
              {/* Primary Action */}
              <button 
                onClick={() => {
                    onUpdateStatus(lead.id, LeadStatus.REPLIED);
                    onClose();
                }}
                className="flex-1 flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg px-4 py-2.5 font-semibold text-sm transition-all shadow-sm"
              >
                <CheckCircle size={18} />
                Marcar como Respondido
              </button>
            </div>
            
            {/* Secondary quick actions */}
            <div className="flex justify-center gap-6 pt-2">
              <button className="text-slate-500 hover:text-primary-600 text-xs font-medium flex items-center gap-1 transition-colors">
                <Clock size={16} />
                Agendar Follow-up
              </button>
              <button className="text-slate-500 hover:text-primary-600 text-xs font-medium flex items-center gap-1 transition-colors">
                <Forward size={16} />
                Encaminhar e-mail
              </button>
            </div>
          </div>
        </footer>
      </aside>
    </>
  );
};

export default LeadDetail;