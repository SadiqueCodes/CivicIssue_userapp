import { supabase } from '../config/supabase';

export interface UserProfile {
  id?: string;
  user_id: string;
  name: string;
  email: string;
  phone?: string;
  role?: 'admin' | 'staff' | 'citizen';
  status?: 'active' | 'inactive';
  location?: string;
  avatar?: string;
  created_at?: string;
  updated_at?: string;
}

class UserService {
  /**
   * Create or update user profile in Supabase
   */
  async saveUserProfile(userData: UserProfile): Promise<boolean> {
    try {
      // Check if user already exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .eq('user_id', userData.user_id)
        .single();

      if (existingUser) {
        // Update existing user
        const { error } = await supabase
          .from('users')
          .update({
            name: userData.name,
            email: userData.email,
            phone: userData.phone,
            location: userData.location,
            avatar: userData.avatar,
          })
          .eq('user_id', userData.user_id);

        if (error) throw error;
      } else {
        // Insert new user
        const { error } = await supabase
          .from('users')
          .insert({
            user_id: userData.user_id,
            name: userData.name,
            email: userData.email,
            phone: userData.phone,
            role: userData.role || 'citizen',
            status: userData.status || 'active',
            location: userData.location,
            avatar: userData.avatar,
          });

        if (error) throw error;
      }

      return true;
    } catch (error) {
      console.error('Error saving user profile:', error);
      return false;
    }
  }

  /**
   * Get user profile by user_id
   */
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  }

  /**
   * Update user profile
   */
  async updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('users')
        .update(updates)
        .eq('user_id', userId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error updating user profile:', error);
      return false;
    }
  }
}

export const userService = new UserService();
