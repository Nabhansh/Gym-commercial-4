import { createClient } from '@supabase/supabase-js';

// Load from environment variables so the demo mode button works when unconfigured
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://pfllwfpvkrwfqcdlxqzr.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBmbGx3ZnB2a3J3ZnFjZGx4cXpyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEzMTA0MDksImV4cCI6MjA4Njg4NjQwOX0.2eV9fsikd2mrT9O2jQPrjzlbQFbyu6NG_IrKutrLS_Y';

export const isSupabaseConfigured = () => {
  return (
    !!SUPABASE_URL &&
    SUPABASE_URL.startsWith('https://') &&
    !SUPABASE_URL.includes('your-project') &&
    !!SUPABASE_KEY &&
    SUPABASE_KEY.startsWith('eyJ') &&
    SUPABASE_KEY.length > 20
  );
};

// Initialize Supabase client with robust auth settings
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});