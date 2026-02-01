import React, { useState, useMemo } from 'react';
import { Search, ListFilter, Reply, ArrowLeftRight, Check, Plus } from 'lucide-react';
import { Lead, LeadStatus, Priority, LeadFilter } from '../types';
import Badge from '../components/Badge';
import LeadDetail from '../components/LeadDetail';
import NewLeadModal from '../components/NewLeadModal';
import { classifyLeadMessage } from '../services/geminiService';

// Mock Data
const MOCK_LEADS: Lead[] = [
  {
    id: '1',
    name: 'Ana Silva',
    company: 'TechFlow Inc.',
    email: 'ana.silva@techflow.com',
    message: 'Olá time, gostaria de agendar uma demo para a próxima semana e entender melhor os preços para o plano Enterprise. Temos urgência na implementação.',
    priority: Priority.HOT,
    status: LeadStatus.NEW,
    timestamp: new Date(Date.now() - 1000 * 60 * 2), // 2 mins ago
    source: 'Website Form',
    confidenceScore: 92
  },
  {
    id: '2',
    name: 'Carlos Mendes',
    company: 'Retail Solutions',
    email: 'carlos@retail.com.br',
    message: 'Vocês possuem integração nativa com Salesforce? Estamos avaliando algumas opções de mercado para migrar nosso CRM atual.',
    priority: Priority.WARM,
    status: LeadStatus.VIEWED,
    timestamp: new Date(Date.now() - 1000 * 60 * 45), // 45 mins ago
    source: 'Email',
    confidenceScore: 78
  },
  {
    id: '3',
    name: 'Roberto Souza',
    company: 'Grupo Mappin',
    email: 'rsouza@mappin.com',
    message: 'Precisamos de um orçamento urgente para 50 licenças. O diretor aprovou a verba e queremos fechar até sexta-feira.',
    priority: Priority.HOT,
    status: LeadStatus.NEW,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 18), // Yesterday
    source: 'WhatsApp',
    confidenceScore: 98
  },
  {
    id: '4',
    name: 'Juliana Alencar',
    company: 'Startup Hub',
    email: 'ju@startup.io',
    message: 'Obrigado por baixar o nosso eBook sobre produtividade. Clique aqui se quiser se descadastrar da nossa lista.',
    priority: Priority.COLD,
    status: LeadStatus.VIEWED,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 25), // Yesterday
    source: 'Automated Response',
    confidenceScore: 99
  }
];

const Inbox: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>(MOCK_LEADS);
  const [filter, setFilter] = useState<LeadFilter>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isNewLeadModalOpen, setIsNewLeadModalOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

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
  const handleUpdateStatus = (id: string, status: LeadStatus) => {
    setLeads(leads.map(l => l.id === id ? { ...l, status } : l));
  };

  const handleUpdatePriority = (id: string, priority: Priority) => {
    setLeads(leads.map(l => l.id === id ? { ...l, priority } : l));
  };

  const handleManualIngest = async (data: any) => {
    setIsAnalyzing(true);
    
    // Call AI
    const classification = await classifyLeadMessage(data.name, data.company, data.message);
    
    const newLead: Lead = {
      id: Math.random().toString(36).substr(2, 9),
      ...data,
      priority: classification.priority,
      confidenceScore: classification.confidence,
      status: LeadStatus.NEW,
      timestamp: new Date(),
    };

    setLeads([newLead, ...leads]);
    setIsAnalyzing(false);
    setIsNewLeadModalOpen(false);
  };

  const formatRelativeTime = (date: Date) => {
    const diff = Math.floor((new Date().getTime() - date.getTime()) / 60000); // minutes
    if (diff < 60) return `${diff} min atrás`;
    const hours = Math.floor(diff / 60);
    if (hours < 24) return `${hours}h atrás`;
    return 'Ontem';
  };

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