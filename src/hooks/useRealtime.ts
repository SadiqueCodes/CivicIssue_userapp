import { useEffect, useState, useCallback } from 'react';
import { issueService } from '../services/issueService';
import { Issue, Comment, Notification } from '../config/supabase';
import { Alert } from 'react-native';

export function useRealtimeIssues(filters?: any) {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchIssues = useCallback(async () => {
    try {
      const data = await issueService.getIssues(filters);
      setIssues(data);
    } catch (error) {
      console.error('Error fetching issues:', error);
      Alert.alert('Error', 'Failed to load issues');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filters]);

  const refresh = useCallback(() => {
    setRefreshing(true);
    fetchIssues();
  }, [fetchIssues]);

  useEffect(() => {
    fetchIssues();

    const subscription = issueService.subscribeToIssues((payload) => {
      if (payload.eventType === 'INSERT') {
        setIssues(prev => [payload.new as Issue, ...prev]);
      } else if (payload.eventType === 'UPDATE') {
        setIssues(prev => prev.map(issue => 
          issue.id === payload.new.id ? payload.new as Issue : issue
        ));
      } else if (payload.eventType === 'DELETE') {
        setIssues(prev => prev.filter(issue => issue.id !== payload.old.id));
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchIssues]);

  return { issues, loading, refreshing, refresh };
}

export function useRealtimeComments(issueId: string) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!issueId) return;

    const fetchComments = async () => {
      try {
        const data = await issueService.getComments(issueId);
        setComments(data);
      } catch (error) {
        console.error('Error fetching comments:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchComments();

    const subscription = issueService.subscribeToComments(issueId, (payload) => {
      if (payload.eventType === 'INSERT') {
        setComments(prev => [payload.new as Comment, ...prev]);
      } else if (payload.eventType === 'UPDATE') {
        setComments(prev => prev.map(comment => 
          comment.id === payload.new.id ? payload.new as Comment : comment
        ));
      } else if (payload.eventType === 'DELETE') {
        setComments(prev => prev.filter(comment => comment.id !== payload.old.id));
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [issueId]);

  const addComment = async (content: string, userId: string, userName: string) => {
    try {
      await issueService.addComment({
        issue_id: issueId,
        user_id: userId,
        user_name: userName,
        content
      });
    } catch (error) {
      console.error('Error adding comment:', error);
      Alert.alert('Error', 'Failed to add comment');
    }
  };

  return { comments, loading, addComment };
}

export function useRealtimeNotifications(userId: string) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    const fetchNotifications = async () => {
      try {
        const data = await issueService.getNotifications(userId);
        setNotifications(data);
        setUnreadCount(data.filter(n => !n.read).length);
      } catch (error) {
        console.error('Error fetching notifications:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();

    const subscription = issueService.subscribeToNotifications(userId, (payload) => {
      if (payload.eventType === 'INSERT') {
        const newNotification = payload.new as Notification;
        setNotifications(prev => [newNotification, ...prev]);
        setUnreadCount(prev => prev + 1);
        
        // Show alert for new notification
        Alert.alert(
          newNotification.title,
          newNotification.message,
          [{ text: 'OK' }]
        );
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [userId]);

  const markAsRead = async (id: string) => {
    try {
      await issueService.markNotificationRead(id);
      setNotifications(prev => prev.map(n => 
        n.id === id ? { ...n, read: true } : n
      ));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await issueService.markAllNotificationsRead(userId);
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  return { 
    notifications, 
    unreadCount, 
    loading, 
    markAsRead, 
    markAllAsRead 
  };
}