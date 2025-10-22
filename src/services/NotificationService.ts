import { ApiClient } from '@/api/ApiClient';

export interface NotificationData {
  [key: string]: any;
}

export interface Notification {
  _id: string;
  recipientId: string;
  actorId?: string;
  type: string;
  title: string;
  message: string;
  data: NotificationData;
  groupId?: string;
  expenseId?: string;
  settlementId?: string;
  isRead: boolean;
  isDeleted: boolean;
  isSent: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationListResponse {
  notifications: Notification[];
  total: number;
  unreadCount: number;
  hasMore: boolean;
}

export interface NotificationFilters {
  page?: number;
  limit?: number;
  isRead?: boolean;
  type?: string;
}

export class NotificationService {
  // Get user notifications with pagination and filters
  static async getNotifications(filters: NotificationFilters = {}): Promise<NotificationListResponse> {
    const params: string[] = [];
    
    if (filters.page) params.push(`page=${filters.page}`);
    if (filters.limit) params.push(`limit=${filters.limit}`);
    if (filters.isRead !== undefined) params.push(`isRead=${filters.isRead}`);
    if (filters.type) params.push(`type=${filters.type}`);

    const queryString = params.length > 0 ? `?${params.join('&')}` : '';
    const response = await ApiClient.get(`/notifications${queryString}`);
    return response.data;
  }

  // Mark notification as read
  static async markAsRead(notificationId: string): Promise<Notification> {
    const response = await ApiClient.put(`/notifications/${notificationId}/read`);
    return response.data;
  }

  // Mark all notifications as read
  static async markAllAsRead(): Promise<{ markedCount: number; message: string }> {
    const response = await ApiClient.put('/notifications/mark-all-read');
    return response.data;
  }

  // Get unread notifications count
  static async getUnreadNotifications(): Promise<NotificationListResponse> {
    return this.getNotifications({ isRead: false, limit: 100 });
  }

  // Get notifications by type
  static async getNotificationsByType(type: string): Promise<NotificationListResponse> {
    return this.getNotifications({ type, limit: 50 });
  }
} 