import { supabase } from './supabase';
import { Lead, Priority, LeadStatus } from '../types';

// Convert database row to Lead type
const mapDbToLead = (row: any): Lead => ({
    id: row.id,
    name: row.name,
    company: row.company,
    email: row.email,
    phone: row.phone,
    message: row.message,
    source: row.source,
    priority: row.priority as Priority,
    status: row.status as LeadStatus,
    confidenceScore: row.confidence_score,
    notes: row.notes,
    timestamp: new Date(row.created_at),
});

// Convert Lead to database format
const mapLeadToDb = (lead: Partial<Lead>) => ({
    name: lead.name,
    company: lead.company,
    email: lead.email,
    phone: lead.phone,
    message: lead.message,
    source: lead.source,
    priority: lead.priority,
    status: lead.status,
    confidence_score: lead.confidenceScore,
    notes: lead.notes,
});

export const leadsService = {
    // Get all leads
    async getAll(): Promise<Lead[]> {
        const { data, error } = await supabase
            .from('leads')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching leads:', error);
            throw error;
        }

        return (data || []).map(mapDbToLead);
    },

    // Get a single lead by ID
    async getById(id: string): Promise<Lead | null> {
        const { data, error } = await supabase
            .from('leads')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            console.error('Error fetching lead:', error);
            return null;
        }

        return data ? mapDbToLead(data) : null;
    },

    // Create a new lead
    async create(lead: Omit<Lead, 'id' | 'timestamp'>): Promise<Lead> {
        const { data, error } = await supabase
            .from('leads')
            .insert(mapLeadToDb(lead))
            .select()
            .single();

        if (error) {
            console.error('Error creating lead:', error);
            throw error;
        }

        return mapDbToLead(data);
    },

    // Update a lead
    async update(id: string, updates: Partial<Lead>): Promise<Lead> {
        const dbUpdates: any = {};

        if (updates.name !== undefined) dbUpdates.name = updates.name;
        if (updates.company !== undefined) dbUpdates.company = updates.company;
        if (updates.email !== undefined) dbUpdates.email = updates.email;
        if (updates.phone !== undefined) dbUpdates.phone = updates.phone;
        if (updates.message !== undefined) dbUpdates.message = updates.message;
        if (updates.source !== undefined) dbUpdates.source = updates.source;
        if (updates.priority !== undefined) dbUpdates.priority = updates.priority;
        if (updates.status !== undefined) dbUpdates.status = updates.status;
        if (updates.confidenceScore !== undefined) dbUpdates.confidence_score = updates.confidenceScore;
        if (updates.notes !== undefined) dbUpdates.notes = updates.notes;

        const { data, error } = await supabase
            .from('leads')
            .update(dbUpdates)
            .eq('id', id)
            .select()
            .single();

        if (error) {
            console.error('Error updating lead:', error);
            throw error;
        }

        return mapDbToLead(data);
    },

    // Delete a lead
    async delete(id: string): Promise<void> {
        const { error } = await supabase
            .from('leads')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Error deleting lead:', error);
            throw error;
        }
    },

    // Update status only
    async updateStatus(id: string, status: LeadStatus): Promise<Lead> {
        return this.update(id, { status });
    },

    // Update priority only
    async updatePriority(id: string, priority: Priority): Promise<Lead> {
        return this.update(id, { priority });
    },
};
