import React from 'react';
import { Inbox, Settings, LayoutGrid, CheckCircle2 } from 'lucide-react';

interface SidebarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  unreadCount: number;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView, unreadCount }) => {
  const navItems = [
    { id: 'inbox', label: 'Inbox', icon: <Inbox size={22} />, count: unreadCount },
    { id: 'integrations', label: 'Integrações', icon: <LayoutGrid size={22} /> },
    { id: 'corrections', label: 'Feed de Correções', icon: <CheckCircle2 size={22} /> },
    { id: 'settings', label: 'Configurações', icon: <Settings size={22} /> },
  ];

  return (
    <aside className="w-64 flex-shrink-0 bg-white border-r border-slate-200 flex flex-col h-full z-10 hidden md:flex">
      {/* Header */}
      <div className="p-6 pb-4">
        <div className="flex gap-3 items-center">
          <div className="bg-primary-600 aspect-square rounded-lg size-10 flex items-center justify-center text-white shadow-md">
            <Inbox size={24} />
          </div>
          <div className="flex flex-col">
            <h1 className="text-slate-900 text-base font-bold leading-tight">LeadsInbox</h1>
            <p className="text-slate-500 text-xs font-normal">Vendas Inbound</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-4 py-2 flex flex-col gap-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.id)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg w-full text-left transition-all duration-200 group
              ${currentView === item.id 
                ? 'bg-blue-50 text-primary-600 font-semibold' 
                : 'text-slate-600 hover:bg-slate-50 font-medium'}`}
          >
            <span className={`transition-transform duration-200 ${currentView === item.id ? 'scale-110' : 'group-hover:scale-110'}`}>
              {item.icon}
            </span>
            <span className="text-sm">{item.label}</span>
            {item.count ? (
              <span className={`ml-auto text-xs font-bold px-2 py-0.5 rounded-full ${currentView === item.id ? 'bg-primary-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                {item.count}
              </span>
            ) : null}
          </button>
        ))}
      </nav>

      {/* User */}
      <div className="p-4 border-t border-slate-200">
        <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors">
          <img 
            src="https://picsum.photos/100/100" 
            alt="User" 
            className="rounded-full size-9 shadow-sm object-cover" 
          />
          <div className="flex flex-col min-w-0">
            <p className="text-slate-900 text-sm font-medium truncate">Ricardo Oliveira</p>
            <p className="text-slate-500 text-xs truncate">ricardo@techflow.com</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;