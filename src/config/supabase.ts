import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://gwflrcmaxivxphsdkyyy.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd3ZmxyY21heGl2eHBoc2RreXl5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4NjcyMzUsImV4cCI6MjA3NDQ0MzIzNX0.okMH_oGgYrCTiFGA5v17VjQOKe6KdfyZUDl3y3bfPN0';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export type Issue = {
  id: string;
  title: string;
  description: string;
  category: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  images: string[];
  user_id: string;
  user_name: string;
  user_email: string;
  assigned_to?: string;
  resolved_at?: string;
  created_at: string;
  updated_at: string;
  votes: number;
  comments_count: number;
};

export type Comment = {
  id: string;
  issue_id: string;
  user_id: string;
  user_name: string;
  content: string;
  created_at: string;
};

export type Notification = {
  id: string;
  user_id: string;
  type: 'issue_status' | 'comment' | 'assignment' | 'system';
  title: string;
  message: string;
  issue_id?: string;
  read: boolean;
  created_at: string;
};