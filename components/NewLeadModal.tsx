import React, { useState } from 'react';
import { X, Sparkles, Loader2 } from 'lucide-react';

interface NewLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  isAnalyzing: boolean;
}

const NewLeadModal: React.FC<NewLeadModalProps> = ({ isOpen, onClose, onSubmit, isAnalyzing }) => {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    source: 'Manual Input',
    message: ''
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary-600" />
            Ingestão Manual com IA
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nome</label>
              <input 
                required
                type="text" 
                className="w-full rounded-lg border-slate-300 focus:ring-primary-600 focus:border-primary-600 text-sm"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Ex: João Silva"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Empresa</label>
              <input 
                required
                type="text" 
                className="w-full rounded-lg border-slate-300 focus:ring-primary-600 focus:border-primary-600 text-sm"
                value={formData.company}
                onChange={(e) => setFormData({...formData, company: e.target.value})}
                placeholder="Ex: TechFlow Inc."
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input 
              required
              type="email" 
              className="w-full rounded-lg border-slate-300 focus:ring-primary-600 focus:border-primary-600 text-sm"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              placeholder="joao@exemplo.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Mensagem do Lead</label>
            <textarea 
              required
              rows={4}
              className="w-full rounded-lg border-slate-300 focus:ring-primary-600 focus:border-primary-600 text-sm"
              value={formData.message}
              onChange={(e) => setFormData({...formData, message: e.target.value})}
              placeholder="Cole a mensagem aqui..."
            ></textarea>
            <p className="text-xs text-slate-500 mt-1">A IA analisará este texto para definir a prioridade.</p>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              disabled={isAnalyzing}
              className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 flex items-center gap-2 disabled:opacity-70"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Analisando...
                </>
              ) : (
                'Classificar & Adicionar'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewLeadModal;