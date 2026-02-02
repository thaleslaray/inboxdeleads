import React, { useState, useEffect } from 'react';
import { BookOpen, Webhook, Link, Copy, RefreshCw, Check, Loader2, Eye, Bot, Key, Save, Trash2 } from 'lucide-react';
import { WebhookLog } from '../types';
import { webhookLogsService } from '../services/webhookLogsService';
import { settingsService, SETTINGS_KEYS } from '../services/settingsService';

// Webhook URL - using the Supabase Edge Function
const WEBHOOK_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ingest-lead`;

const Integrations: React.FC = () => {
  const [logs, setLogs] = useState<WebhookLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState<'url' | 'curl' | null>(null);
  const [selectedPayload, setSelectedPayload] = useState<any>(null);

  // Gemini settings
  const [geminiKey, setGeminiKey] = useState('');
  const [savedGeminiKey, setSavedGeminiKey] = useState('');
  const [isSavingKey, setIsSavingKey] = useState(false);
  const [keyStatus, setKeyStatus] = useState<'idle' | 'saved' | 'error'>('idle');

  // Load logs and settings
  useEffect(() => {
    loadLogs();
    loadGeminiKey();
  }, []);

  const loadLogs = async () => {
    setIsLoading(true);
    try {
      const data = await webhookLogsService.getAll();
      setLogs(data);
    } catch (error) {
      console.error('Failed to load logs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadGeminiKey = async () => {
    const key = await settingsService.get(SETTINGS_KEYS.GEMINI_API_KEY);
    if (key) {
      setSavedGeminiKey(key);
      setGeminiKey(key);
    }
  };

  const saveGeminiKey = async () => {
    setIsSavingKey(true);
    setKeyStatus('idle');
    try {
      const success = await settingsService.set(SETTINGS_KEYS.GEMINI_API_KEY, geminiKey);
      if (success) {
        setSavedGeminiKey(geminiKey);
        setKeyStatus('saved');
        setTimeout(() => setKeyStatus('idle'), 3000);
      } else {
        setKeyStatus('error');
      }
    } catch (error) {
      setKeyStatus('error');
    } finally {
      setIsSavingKey(false);
    }
  };

  const deleteGeminiKey = async () => {
    setIsSavingKey(true);
    try {
      await settingsService.delete(SETTINGS_KEYS.GEMINI_API_KEY);
      setGeminiKey('');
      setSavedGeminiKey('');
      setKeyStatus('idle');
    } finally {
      setIsSavingKey(false);
    }
  };

  const copyToClipboard = async (text: string, type: 'url' | 'curl') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      setTimeout(() => setCopied(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const viewPayload = async (id: string) => {
    try {
      const payload = await webhookLogsService.getPayload(id);
      setSelectedPayload(payload);
    } catch (error) {
      console.error('Failed to load payload:', error);
    }
  };

  const curlExample = `curl -X POST ${WEBHOOK_URL} \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "João Silva",
    "email": "joao@exemplo.com",
    "company": "Empresa Teste",
    "message": "Gostaria de um orçamento",
    "source": "Meu Formulário"
  }'`;

  const maskKey = (key: string) => {
    if (!key || key.length < 8) return key;
    return key.slice(0, 4) + '•'.repeat(key.length - 8) + key.slice(-4);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Integrações</h1>
            <p className="text-sm text-slate-500 mt-1">Gerencie integrações externas e configurações de IA.</p>
          </div>
          <a
            href="https://supabase.com/docs/guides/functions"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors text-sm font-medium"
          >
            <BookOpen size={18} />
            Documentação API
          </a>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-8 md:px-8">
        <div className="max-w-4xl mx-auto space-y-8">

          {/* Gemini AI Config */}
          <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                <Bot size={24} />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-bold text-slate-900">Configuração Gemini AI</h2>
                <p className="text-sm text-slate-500">Configure a API do Google Gemini para classificação inteligente de leads.</p>
              </div>
              {savedGeminiKey ? (
                <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700">
                  <span className="size-1.5 rounded-full bg-green-600"></span>
                  Configurado
                </span>
              ) : (
                <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700">
                  <span className="size-1.5 rounded-full bg-amber-600"></span>
                  Usando heurísticas
                </span>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">API Key do Gemini</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <Key size={18} className="text-slate-400" />
                    </div>
                    <input
                      type="password"
                      placeholder="AIza..."
                      value={geminiKey}
                      onChange={(e) => setGeminiKey(e.target.value)}
                      className="block w-full rounded-lg border-0 py-2.5 pl-10 pr-4 text-slate-900 bg-slate-50 ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 text-sm"
                    />
                  </div>
                  <button
                    onClick={saveGeminiKey}
                    disabled={isSavingKey || !geminiKey || geminiKey === savedGeminiKey}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium transition-colors"
                  >
                    {isSavingKey ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : keyStatus === 'saved' ? (
                      <Check size={16} />
                    ) : (
                      <Save size={16} />
                    )}
                    {keyStatus === 'saved' ? 'Salvo!' : 'Salvar'}
                  </button>
                  {savedGeminiKey && (
                    <button
                      onClick={deleteGeminiKey}
                      disabled={isSavingKey}
                      className="flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Remover API Key"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                {savedGeminiKey && (
                  <p className="mt-2 text-xs text-slate-500">
                    Chave atual: <code className="bg-slate-100 px-1 py-0.5 rounded">{maskKey(savedGeminiKey)}</code>
                  </p>
                )}
              </div>

              <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-600">
                <p className="font-medium text-slate-700 mb-1">Como obter uma API Key:</p>
                <ol className="list-decimal list-inside space-y-1 text-xs">
                  <li>Acesse <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">Google AI Studio</a></li>
                  <li>Clique em "Create API Key"</li>
                  <li>Copie a chave gerada e cole aqui</li>
                </ol>
              </div>
            </div>
          </section>

          {/* Webhook Config Card */}
          <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-50 rounded-lg text-primary-600">
                <Webhook size={24} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Webhook de Leads</h2>
                <p className="text-sm text-slate-500">Receba leads de fontes externas via HTTP POST.</p>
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
                      value={WEBHOOK_URL}
                      className="block w-full rounded-l-lg border-0 py-2.5 pl-10 text-slate-900 bg-slate-50 ring-1 ring-inset ring-slate-300 font-mono text-sm focus:ring-2 focus:ring-inset focus:ring-primary-600"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(WEBHOOK_URL, 'url')}
                    className="relative -ml-px inline-flex items-center gap-x-1.5 rounded-r-lg px-4 py-2 text-sm font-semibold text-slate-900 ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
                  >
                    {copied === 'url' ? <Check size={16} className="text-green-600" /> : <Copy size={16} className="text-slate-500" />}
                    {copied === 'url' ? 'Copiado!' : 'Copiar'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Exemplo cURL</label>
                <div className="relative group">
                  <button
                    onClick={() => copyToClipboard(curlExample, 'curl')}
                    className="absolute right-2 top-2 p-1.5 text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-700 rounded transition-colors opacity-0 group-hover:opacity-100"
                  >
                    {copied === 'curl' ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
                  </button>
                  <pre className="bg-slate-900 text-slate-50 rounded-lg p-4 overflow-x-auto text-sm font-mono border border-slate-800 leading-relaxed">
                    {curlExample}
                  </pre>
                </div>
              </div>
            </div>
          </section>

          {/* Logs */}
          <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Últimos Eventos Recebidos</h3>
              <button
                onClick={loadLogs}
                disabled={isLoading}
                className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1 disabled:opacity-50"
              >
                <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
                Atualizar
              </button>
            </div>

            {isLoading ? (
              <div className="p-12 flex items-center justify-center">
                <Loader2 className="size-6 animate-spin text-primary-600" />
              </div>
            ) : logs.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <p>Nenhum webhook recebido ainda.</p>
                <p className="text-sm mt-2">Envie um POST para a URL acima para testar.</p>
              </div>
            ) : (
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
                    {logs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${log.status >= 200 && log.status < 300
                              ? 'bg-green-50 text-green-700 ring-green-600/20'
                              : 'bg-red-50 text-red-700 ring-red-600/20'
                            }`}>
                            <span className={`size-1.5 rounded-full ${log.status >= 200 && log.status < 300 ? 'bg-green-600' : 'bg-red-600'}`}></span>
                            {log.status >= 200 && log.status < 300 ? `Sucesso (${log.status})` : `Falha (${log.status})`}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-700">{log.source}</td>
                        <td className="px-6 py-4 text-slate-500">{log.timestamp}</td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => viewPayload(log.id)}
                            className="text-slate-400 hover:text-primary-600 transition-colors"
                            title="Ver Payload"
                          >
                            <Eye size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

        </div>
      </div>

      {/* Payload Modal */}
      {selectedPayload && (
        <>
          <div
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40"
            onClick={() => setSelectedPayload(null)}
          />
          <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-2xl mx-auto bg-white rounded-xl shadow-2xl z-50 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Payload Recebido</h3>
              <button
                onClick={() => setSelectedPayload(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>
            <pre className="p-6 bg-slate-50 overflow-auto max-h-96 text-sm font-mono text-slate-700">
              {JSON.stringify(selectedPayload, null, 2)}
            </pre>
          </div>
        </>
      )}
    </div>
  );
};

export default Integrations;