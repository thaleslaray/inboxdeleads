import { supabase } from './supabase';
import { WebhookLog } from '../types';

// Convert database row to WebhookLog type
const mapDbToLog = (row: any): WebhookLog => ({
    id: row.id,
    status: row.status,
    source: row.source,
    timestamp: new Date(row.created_at).toLocaleString('pt-BR'),
    payload_summary: JSON.stringify(row.payload).slice(0, 50) + '...',
});

export const webhookLogsService = {
    // Get all webhook logs
    async getAll(limit = 20): Promise<WebhookLog[]> {
        const { data, error } = await supabase
            .from('webhook_logs')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(limit);

        if (error) {
            console.error('Error fetching webhook logs:', error);
            throw error;
        }

        return (data || []).map(mapDbToLog);
    },

    // Get payload by ID
    async getPayload(id: string): Promise<any> {
        const { data, error } = await supabase
            .from('webhook_logs')
            .select('payload')
            .eq('id', id)
            .single();

        if (error) {
            console.error('Error fetching payload:', error);
            return null;
        }

        return data?.payload;
    },
};
