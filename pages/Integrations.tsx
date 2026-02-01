import React from 'react';
import { BookOpen, Webhook, Link, Copy, RefreshCw, Database } from 'lucide-react';
import { WebhookLog } from '../types';

const Integrations: React.FC = () => {
  const mockLogs: WebhookLog[] = [
    { id: '1', status: 200, source: 'Typeform LP #1', timestamp: '12 min atrás', payload_summary: '{...}' },
    { id: '2', status: 200, source: 'Salesforce CRM', timestamp: '45 min atrás', payload_summary: '{...}' },
    { id: '3', status: 400, source: 'Desconhecido (192.168.x.x)', timestamp: '1h 20min atrás', payload_summary: 'Error' },
    { id: '4', status: 200, source: 'WordPress Contact Form', timestamp: 'Ontem, 18:30', payload_summary: '{...}' },
  ];

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Integrações</h1>
            <p className="text-sm text-slate-500 mt-1">Gerencie a entrada de leads externos via Webhook.</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors text-sm font-medium">
            <BookOpen size={18} />
            Documentação API
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-8 md:px-8">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Config Card */}
          <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-50 rounded-lg text-primary-600">
                <Webhook size={24} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Configuração de Webhook</h2>
                <p className="text-sm text-slate-500">URL única para recebimento de dados JSON.</p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">URL de Destino (Endpoint)</label>
                <div className="flex shadow-sm rounded-lg">
                  <div className="relative flex-grow focus-within:z-10">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <Link size={18} className="text-slate-400" />
                    </div>
                    <input 
                      type="text" 
                      readOnly
                      value="https://api.leadsinbox.app/v1/webhook/8f92a-b2c3-custom-x"
                      className="block w-full rounded-l-lg border-0 py-2.5 pl-10 text-slate-900 bg-slate-50 ring-1 ring-inset ring-slate-300 font-mono text-sm focus:ring-2 focus:ring-inset focus:ring-primary-600"
                    />
                  </div>
                  <button type="button" className="relative -ml-px inline-flex items-center gap-x-1.5 rounded-r-lg px-4 py-2 text-sm font-semibold text-slate-900 ring-1 ring-inset ring-slate-300 hover:bg-slate-50">
                    <Copy size={16} className="text-slate-500" />
                    Copiar
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Exemplo cURL</label>
                <div className="relative group">
                    <button className="absolute right-2 top-2 p-1.5 text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-700 rounded transition-colors opacity-0 group-hover:opacity-100">
                        <Copy size={16} />
                    </button>
                    <pre className="bg-slate-900 text-slate-50 rounded-lg p-4 overflow-x-auto text-sm font-mono border border-slate-800 leading-relaxed">
{`curl -X POST https://api.leadsinbox.app/v1/webhook/8f92a-b2c3-custom-x \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "João Silva",
    "email": "joao@exemplo.com",
    "company": "Empresa Teste",
    "message": "Gostaria de um orçamento",
    "priority": "high"
  }'`}
                    </pre>
                </div>
                <p className="mt-2 text-xs text-slate-500">Certifique-se de enviar o header <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-700">Content-Type: application/json</code>.</p>
              </div>
            </div>
          </section>

          {/* Logs */}
          <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Últimos Eventos Recebidos</h3>
              <button className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1">
                <RefreshCw size={16} />
                Atualizar
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Status</th>
                    <th className="px-6 py-3 font-semibold">Origem</th>
                    <th className="px-6 py-3 font-semibold">Data/Hora</th>
                    <th className="px-6 py-3 font-semibold text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {mockLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                            log.status === 200 
                                ? 'bg-green-50 text-green-700 ring-green-600/20' 
                                : 'bg-red-50 text-red-700 ring-red-600/20'
                        }`}>
                          <span className={`size-1.5 rounded-full ${log.status === 200 ? 'bg-green-600' : 'bg-red-600'}`}></span>
                          {log.status === 200 ? 'Sucesso (200)' : `Falha (${log.status})`}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-700">{log.source}</td>
                      <td className="px-6 py-4 text-slate-500">{log.timestamp}</td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-slate-400 hover:text-primary-600 transition-colors" title="Ver Payload">
                          <Database size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};

export default Integrations;