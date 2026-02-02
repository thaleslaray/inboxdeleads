import { supabase } from './supabase';
import { Priority, CorrectionLog } from '../types';

// Convert database row to CorrectionLog type
const mapDbToCorrection = (row: any): CorrectionLog => ({
    id: row.id,
    leadName: row.lead_name,
    originalPriority: row.original_priority as Priority,
    newPriority: row.new_priority as Priority,
    correctedBy: row.corrected_by,
    timestamp: new Date(row.created_at),
    reason: row.reason,
});

export const correctionsService = {
    // Get all corrections
    async getAll(): Promise<CorrectionLog[]> {
        const { data, error } = await supabase
            .from('corrections')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching corrections:', error);
            throw error;
        }

        return (data || []).map(mapDbToCorrection);
    },

    // Create a new correction
    async create(correction: {
        leadId?: string;
        leadName: string;
        originalPriority: Priority;
        newPriority: Priority;
        correctedBy?: string;
        reason?: string;
    }): Promise<CorrectionLog> {
        const { data, error } = await supabase
            .from('corrections')
            .insert({
                lead_id: correction.leadId,
                lead_name: correction.leadName,
                original_priority: correction.originalPriority,
                new_priority: correction.newPriority,
                corrected_by: correction.correctedBy || 'Usuário',
                reason: correction.reason,
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating correction:', error);
            throw error;
        }

        return mapDbToCorrection(data);
    },
};
