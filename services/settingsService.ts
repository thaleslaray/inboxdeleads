import { supabase } from './supabase';

export const settingsService = {
    // Get a setting by key
    async get(key: string): Promise<string | null> {
        const { data, error } = await supabase
            .from('settings')
            .select('value')
            .eq('key', key)
            .single();

        if (error) {
            if (error.code === 'PGRST116') return null; // Not found
            console.error('Error fetching setting:', error);
            return null;
        }

        return data?.value || null;
    },

    // Set a setting (upsert)
    async set(key: string, value: string): Promise<boolean> {
        const { error } = await supabase
            .from('settings')
            .upsert({ key, value }, { onConflict: 'key' });

        if (error) {
            console.error('Error saving setting:', error);
            return false;
        }

        return true;
    },

    // Delete a setting
    async delete(key: string): Promise<boolean> {
        const { error } = await supabase
            .from('settings')
            .delete()
            .eq('key', key);

        if (error) {
            console.error('Error deleting setting:', error);
            return false;
        }

        return true;
    },
};

// Settings keys
export const SETTINGS_KEYS = {
    GEMINI_API_KEY: 'gemini_api_key',
} as const;
