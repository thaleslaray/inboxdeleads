import React, { useState, useMemo, useEffect } from 'react';
import { Search, ListFilter, Reply, ArrowLeftRight, Check, Plus, Loader2 } from 'lucide-react';
import { Lead, LeadStatus, Priority, LeadFilter } from '../types';
import Badge from '../components/Badge';
import LeadDetail from '../components/LeadDetail';
import NewLeadModal from '../components/NewLeadModal';
import { classifyLeadMessage } from '../services/geminiService';
import { leadsService } from '../services/leadsService';
import { correctionsService } from '../services/correctionsService';

const Inbox: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filter, setFilter] = useState<LeadFilter>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isNewLeadModalOpen, setIsNewLeadModalOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load leads from database
  useEffect(() => {
    const loadLeads = async () => {
      try {
        const data = await leadsService.getAll();
        setLeads(data);
      } catch (error) {
        console.error('Failed to load leads:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadLeads();
  }, []);

  // Filter Logic
  const filteredLeads = useMemo(() => {
    return leads
      .filter(lead => {
        const matchesFilter = filter === 'ALL' || lead.priority === filter;
        const matchesSearch =
          lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          lead.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
          lead.message.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesFilter && matchesSearch;
      })
      .sort((a, b) => {
        // Sort: Hot > Warm > Cold, then by Date desc
        const priorityWeight = { [Priority.HOT]: 3, [Priority.WARM]: 2, [Priority.COLD]: 1 };
        const diffPriority = priorityWeight[b.priority] - priorityWeight[a.priority];
        if (diffPriority !== 0) return diffPriority;
        return b.timestamp.getTime() - a.timestamp.getTime();
      });
  }, [leads, filter, searchTerm]);

  // Counts for filter chips
  const counts = useMemo(() => {
    return {
      ALL: leads.length,
      [Priority.HOT]: leads.filter(l => l.priority === Priority.HOT).length,
      [Priority.WARM]: leads.filter(l => l.priority === Priority.WARM).length,
      [Priority.COLD]: leads.filter(l => l.priority === Priority.COLD).length,
    };
  }, [leads]);

  // Actions
  const handleUpdateStatus = async (id: string, status: LeadStatus) => {
    try {
      await leadsService.updateStatus(id, status);
      setLeads(leads.map(l => l.id === id ? { ...l, status } : l));
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const handleUpdatePriority = async (id: string, priority: Priority) => {
    const lead = leads.find(l => l.id === id);
    if (!lead || lead.priority === priority) return;

    try {
      // Save correction for AI feedback
      await correctionsService.create({
        leadId: id,
        leadName: lead.name,
        originalPriority: lead.priority,
        newPriority: priority,
        reason: 'Correção manual pelo usuário',
      });

      await leadsService.updatePriority(id, priority);
      setLeads(leads.map(l => l.id === id ? { ...l, priority } : l));
    } catch (error) {
      console.error('Failed to update priority:', error);
    }
  };

  const handleManualIngest = async (data: any) => {
    setIsAnalyzing(true);

    try {
      // Call AI
      const classification = await classifyLeadMessage(data.name, data.company, data.message);

      const newLead = await leadsService.create({
        ...data,
        priority: classification.priority,
        confidenceScore: classification.confidence,
        status: LeadStatus.NEW,
      });

      setLeads([newLead, ...leads]);
    } catch (error) {
      console.error('Failed to create lead:', error);
    } finally {
      setIsAnalyzing(false);
      setIsNewLeadModalOpen(false);
    }
  };

  const formatRelativeTime = (date: Date) => {
    const diff = Math.floor((new Date().getTime() - date.getTime()) / 60000); // minutes
    if (diff < 60) return `${diff} min atrás`;
    const hours = Math.floor(diff / 60);
    if (hours < 24) return `${hours}h atrás`;
    return 'Ontem';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-8 animate-spin text-primary-600" />
          <p className="text-slate-500 text-sm">Carregando leads...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50 relative">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="px-6 py-5 flex flex-col gap-5">
          {/* Top Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Inbox de Leads</h1>

            {/* Search */}
            <div className="w-full md:max-w-md flex gap-2">
              <label className="relative flex items-center w-full">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                  <Search size={20} />
                </span>
                <input
                  type="text"
                  placeholder="Buscar por nome, empresa ou mensagem..."
                  className="block w-full rounded-lg border-0 py-2.5 pl-10 pr-4 text-slate-900 bg-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6 transition-shadow"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </label>
              <button
                onClick={() => setIsNewLeadModalOpen(true)}
                className="flex items-center gap-2 px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium text-sm whitespace-nowrap shadow-sm"
              >
                <Plus size={18} />
                <span className="hidden sm:inline">Adicionar</span>
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {[
              { id: 'ALL', label: 'Todos', icon: ListFilter, color: 'slate' },
              { id: Priority.HOT, label: 'Quente', icon: null, color: 'red', badge: true },
              { id: Priority.WARM, label: 'Morno', icon: null, color: 'amber', badge: true },
              { id: Priority.COLD, label: 'Frio', icon: null, color: 'slate', badge: true },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id as LeadFilter)}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all border
                  ${filter === f.id
                    ? 'bg-slate-800 text-white border-slate-800'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
              >
                {f.badge ? (
                  <Badge priority={f.id as Priority} showIcon={true} className="border-0 ring-0 px-0 py-0 bg-transparent text-inherit" />
                ) : (
                  <>
                    {f.icon && <f.icon size={16} />}
                    {f.label}
                  </>
                )}
                <span className="opacity-70 ml-1 text-xs">({counts[f.id as keyof typeof counts]})</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-4 py-6 md:px-8">
        <div className="max-w-4xl mx-auto flex flex-col gap-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Lista de Prioridade</h3>

          {filteredLeads.length === 0 ? (
            <div className="text-center py-20 text-slate-400">
              <p>Nenhum lead encontrado.</p>
              <button
                onClick={() => setIsNewLeadModalOpen(true)}
                className="mt-4 text-primary-600 hover:text-primary-700 font-medium text-sm"
              >
                + Adicionar primeiro lead
              </button>
            </div>
          ) : (
            filteredLeads.map((lead) => (
              <div
                key={lead.id}
                onClick={() => {
                  handleUpdateStatus(lead.id, LeadStatus.VIEWED);
                  setSelectedLead(lead);
                }}
                className={`group relative flex flex-col sm:flex-row gap-4 bg-white p-5 rounded-xl shadow-sm border transition-all cursor-pointer
                    ${lead.priority === Priority.HOT ? 'border-l-4 border-l-red-500' : 'border border-slate-200'}
                    hover:shadow-md hover:border-primary-300
                  `}
              >
                {/* New Indicator */}
                {lead.status === LeadStatus.NEW && (
                  <div className="absolute top-5 right-5 sm:static sm:top-auto sm:right-auto flex-shrink-0 sm:pt-1">
                    <div className="size-2.5 rounded-full bg-primary-600 ring-4 ring-primary-600/20" title="Novo lead não lido"></div>
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <h4 className="text-base font-bold text-slate-900 truncate">{lead.name}</h4>
                      <span className="hidden sm:inline text-slate-300">•</span>
                      <span className="text-sm font-medium text-slate-600 truncate">{lead.company}</span>
                    </div>
                    <span className="text-xs font-medium text-slate-500 whitespace-nowrap bg-slate-100 px-2 py-1 rounded-md">
                      {formatRelativeTime(lead.timestamp)}
                    </span>
                  </div>

                  <div className="mb-3">
                    <Badge priority={lead.priority} />
                  </div>

                  <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                    {lead.message}
                  </p>
                </div>

                {/* Quick Actions (visible on hover) */}
                <div className="flex sm:flex-col items-center justify-center gap-2 border-t sm:border-t-0 sm:border-l border-slate-100 pt-4 sm:pt-0 sm:pl-4 mt-4 sm:mt-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                  <button
                    className="flex size-9 items-center justify-center rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
                    title="Responder"
                    onClick={(e) => { e.stopPropagation(); }}
                  >
                    <Reply size={18} />
                  </button>
                  <button
                    className="flex size-9 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                    title="Reclassificar"
                    onClick={(e) => { e.stopPropagation(); /* Logic to reclassify */ }}
                  >
                    <ArrowLeftRight size={18} />
                  </button>
                  <button
                    className="flex size-9 items-center justify-center rounded-lg text-slate-400 hover:text-green-600 hover:bg-green-50 transition-colors"
                    title="Marcar como resolvido"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUpdateStatus(lead.id, LeadStatus.REPLIED);
                    }}
                  >
                    <Check size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Slide Over */}
      <LeadDetail
        lead={selectedLead}
        isOpen={!!selectedLead}
        onClose={() => setSelectedLead(null)}
        onUpdateStatus={handleUpdateStatus}
        onUpdatePriority={handleUpdatePriority}
      />

      {/* New Lead Modal */}
      <NewLeadModal
        isOpen={isNewLeadModalOpen}
        onClose={() => setIsNewLeadModalOpen(false)}
        onSubmit={handleManualIngest}
        isAnalyzing={isAnalyzing}
      />
    </div>
  );
};

export default Inbox;