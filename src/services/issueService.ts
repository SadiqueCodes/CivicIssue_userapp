import { supabase, Issue, Comment, Notification } from '../config/supabase';
import * as Location from 'expo-location';

export const issueService = {
  // Get all issues
  async getIssues(filters?: {
    status?: string;
    category?: string;
    userId?: string;
    search?: string;
  }): Promise<Issue[]> {
    let query = supabase
      .from('issues')
      .select('*')
      .order('created_at', { ascending: false });

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    if (filters?.category) {
      query = query.eq('category', filters.category);
    }
    if (filters?.userId) {
      query = query.eq('user_id', filters.userId);
    }
    if (filters?.search) {
      query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
    }

    const { data, error } = await query;
    
    if (error) throw error;
    return data || [];
  },

  // Get single issue
  async getIssue(id: string): Promise<Issue> {
    const { data, error } = await supabase
      .from('issues')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  // Create new issue
  async createIssue(issue: Omit<Issue, 'id' | 'created_at' | 'updated_at' | 'votes' | 'comments_count'>): Promise<Issue> {
    const { data, error } = await supabase
      .from('issues')
      .insert({
        ...issue,
        votes: 0,
        comments_count: 0
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Update issue
  async updateIssue(id: string, updates: Partial<Issue>): Promise<Issue> {
    const { data, error } = await supabase
      .from('issues')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Delete issue
  async deleteIssue(id: string): Promise<void> {
    const { error } = await supabase
      .from('issues')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Get comments for an issue
  async getComments(issueId: string): Promise<Comment[]> {
    const { data, error } = await supabase
      .from('comments')
      .select('*')
      .eq('issue_id', issueId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Add comment to issue
  async addComment(comment: Omit<Comment, 'id' | 'created_at'>): Promise<Comment> {
    const { data, error } = await supabase
      .from('comments')
      .insert(comment)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Vote for issue
  async voteIssue(issueId: string, userId: string): Promise<{ voted: boolean }> {
    const { data: existingVote } = await supabase
      .from('votes')
      .select('*')
      .eq('issue_id', issueId)
      .eq('user_id', userId)
      .single();

    if (existingVote) {
      // Remove vote
      const { error } = await supabase
        .from('votes')
        .delete()
        .eq('id', existingVote.id);
      
      if (error) throw error;
      return { voted: false };
    } else {
      // Add vote
      const { error } = await supabase
        .from('votes')
        .insert({
          issue_id: issueId,
          user_id: userId
        });
      
      if (error) throw error;
      return { voted: true };
    }
  },

  // Check if user has voted for issue
  async hasVoted(issueId: string, userId: string): Promise<boolean> {
    const { data } = await supabase
      .from('votes')
      .select('id')
      .eq('issue_id', issueId)
      .eq('user_id', userId)
      .single();

    return !!data;
  },

  // Get user notifications
  async getNotifications(userId: string): Promise<Notification[]> {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    return data || [];
  },

  // Mark notification as read
  async markNotificationRead(id: string): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', id);

    if (error) throw error;
  },

  // Mark all notifications as read
  async markAllNotificationsRead(userId: string): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', userId)
      .eq('read', false);

    if (error) throw error;
  },

  // Get current location
  async getCurrentLocation(): Promise<{ lat: number; lng: number; address: string }> {
    const { status } = await Location.requestForegroundPermissionsAsync();
    
    if (status !== 'granted') {
      throw new Error('Location permission not granted');
    }

    const location = await Location.getCurrentPositionAsync({});
    const [address] = await Location.reverseGeocodeAsync({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude
    });

    return {
      lat: location.coords.latitude,
      lng: location.coords.longitude,
      address: `${address.street || ''} ${address.name || ''}, ${address.city || ''}, ${address.region || ''}`
    };
  },

  // Subscribe to real-time updates
  subscribeToIssues(callback: (payload: any) => void) {
    return supabase
      .channel('issues')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'issues' }, callback)
      .subscribe();
  },

  subscribeToComments(issueId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`comments:${issueId}`)
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'comments',
        filter: `issue_id=eq.${issueId}`
      }, callback)
      .subscribe();
  },

  subscribeToNotifications(userId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`notifications:${userId}`)
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'notifications',
        filter: `user_id=eq.${userId}`
      }, callback)
      .subscribe();
  }
};