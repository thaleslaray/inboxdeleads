import React from 'react';
import { Download, ArrowRight, History, Filter } from 'lucide-react';
import { Priority, CorrectionLog } from '../types';
import Badge from '../components/Badge';

const CorrectionsFeed: React.FC = () => {
  // Mock Data
  const corrections: CorrectionLog[] = [
    {
      id: '1',
      leadName: 'Fernanda Costa',
      originalPriority: Priority.WARM,
      newPriority: Priority.HOT,
      correctedBy: 'Ricardo Oliveira',
      timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 min ago
      reason: 'Orçamento solicitado explicitamente'
    },
    {
      id: '2',
      leadName: 'Pedro Santos',
      originalPriority: Priority.COLD,
      newPriority: Priority.WARM,
      correctedBy: 'Ricardo Oliveira',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
      reason: 'Empresa alvo qualificada'
    },
    {
      id: '3',
      leadName: 'Lucas Miller',
      originalPriority: Priority.HOT,
      newPriority: Priority.COLD,
      correctedBy: 'Ana Gerente',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
      reason: 'Estudante pedindo entrevista'
    },
    {
      id: '4',
      leadName: 'Global Tech Support',
      originalPriority: Priority.WARM,
      newPriority: Priority.COLD,
      correctedBy: 'Sistema (Auto-adjustment)',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 26), // 1 day ago
      reason: 'Spam pattern detected'
    }
  ];

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Feed de Correções</h1>
            <p className="text-sm text-slate-500 mt-1">Histórico de ajustes manuais para retreino do modelo.</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors text-sm font-medium shadow-sm">
            <Download size={18} />
            Exportar Sinais (CSV)
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-8 md:px-8">
        <div className="max-w-5xl mx-auto">
          
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            {/* Toolbar */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <History size={16} />
                <span>Últimos 30 dias</span>
              </div>
              <button className="text-slate-400 hover:text-slate-600 transition-colors">
                <Filter size={18} />
              </button>
            </div>

            {/* List */}
            <ul className="divide-y divide-slate-100">
              {corrections.map((item) => (
                <li key={item.id} className="p-6 hover:bg-slate-50 transition-colors">
                  <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
                    
                    {/* Lead Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-bold text-slate-900">{item.leadName}</span>
                        <span className="text-xs text-slate-400">•</span>
                        <span className="text-xs text-slate-500">ID: #{item.id.padStart(4, '0')}</span>
                      </div>
                      <p className="text-sm text-slate-500 truncate">
                        Motivo: <span className="text-slate-700 italic">"{item.reason}"</span>
                      </p>
                    </div>

                    {/* Change Visual */}
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <div className="opacity-60 grayscale scale-90">
                        <Badge priority={item.originalPriority} />
                      </div>
                      <ArrowRight size={16} className="text-slate-300" />
                      <div className="shadow-sm">
                        <Badge priority={item.newPriority} />
                      </div>
                    </div>

                    {/* Meta */}
                    <div className="flex items-center gap-6 text-sm text-slate-500 flex-shrink-0 md:w-48 justify-end">
                        <div className="text-right">
                            <p className="font-medium text-slate-700">{item.correctedBy}</p>
                            <p className="text-xs">{item.timestamp.toLocaleString()}</p>
                        </div>
                    </div>

                  </div>
                </li>
              ))}
            </ul>
            
            {/* Pagination Footer */}
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-center">
                <button className="text-sm text-primary-600 font-medium hover:text-primary-700 transition-colors">
                    Carregar mais
                </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CorrectionsFeed;