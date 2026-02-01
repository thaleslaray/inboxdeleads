import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Inbox from './pages/Inbox';
import Integrations from './pages/Integrations';
import Settings from './pages/Settings';
import CorrectionsFeed from './pages/CorrectionsFeed';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState('inbox');
  // In a real app, unreadCount would come from global state/context
  const unreadCount = 12;

  const renderContent = () => {
    switch (currentView) {
      case 'inbox':
        return <Inbox />;
      case 'integrations':
        return <Integrations />;
      case 'settings':
        return <Settings />;
      case 'corrections':
        return <CorrectionsFeed />;
      default:
        return <Inbox />;
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-900 font-sans">
      <Sidebar 
        currentView={currentView} 
        setCurrentView={setCurrentView} 
        unreadCount={unreadCount} 
      />
      <main className="flex-1 flex flex-col min-w-0 h-full">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;