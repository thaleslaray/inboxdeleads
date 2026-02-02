import React, { useState, useEffect } from 'react';
import { Download, ArrowRight, History, Filter, Loader2 } from 'lucide-react';
import { Priority, CorrectionLog } from '../types';
import Badge from '../components/Badge';
import { correctionsService } from '../services/correctionsService';

const CorrectionsFeed: React.FC = () => {
  const [corrections, setCorrections] = useState<CorrectionLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load corrections from database
  useEffect(() => {
    const loadCorrections = async () => {
      try {
        const data = await correctionsService.getAll();
        setCorrections(data);
      } catch (error) {
        console.error('Failed to load corrections:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadCorrections();
  }, []);

  const handleExportCSV = () => {
    if (corrections.length === 0) return;

    const headers = ['ID', 'Lead', 'Prioridade Original', 'Nova Prioridade', 'Corrigido Por', 'Motivo', 'Data'];
    const rows = corrections.map(c => [
      c.id,
      c.leadName,
      c.originalPriority,
      c.newPriority,
      c.correctedBy,
      c.reason || '',
      c.timestamp.toISOString(),
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `corrections-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-8 animate-spin text-primary-600" />
          <p className="text-slate-500 text-sm">Carregando correções...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Feed de Correções</h1>
            <p className="text-sm text-slate-500 mt-1">Histórico de ajustes manuais para retreino do modelo.</p>
          </div>
          <button
            onClick={handleExportCSV}
            disabled={corrections.length === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors text-sm font-medium shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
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
                <span>{corrections.length} correções registradas</span>
              </div>
              <button className="text-slate-400 hover:text-slate-600 transition-colors">
                <Filter size={18} />
              </button>
            </div>

            {/* List */}
            {corrections.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <p>Nenhuma correção registrada ainda.</p>
                <p className="text-sm mt-2">Correções aparecem aqui quando você reclassifica a prioridade de um lead.</p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {corrections.map((item) => (
                  <li key={item.id} className="p-6 hover:bg-slate-50 transition-colors">
                    <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8">

                      {/* Lead Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-bold text-slate-900">{item.leadName}</span>
                          <span className="text-xs text-slate-400">•</span>
                          <span className="text-xs text-slate-500">ID: #{item.id.slice(0, 8)}</span>
                        </div>
                        <p className="text-sm text-slate-500 truncate">
                          Motivo: <span className="text-slate-700 italic">"{item.reason || 'Não informado'}"</span>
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
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default CorrectionsFeed;