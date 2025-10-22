import {BaseService} from './base-service';
import { API_CONFIG } from './constants';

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

class NotificationService extends BaseService {
    getNotifications = async (page: number, limit: number) => {
        return this.get<NotificationListResponse>(API_CONFIG.NOTIFICATIONS, {
            page,
            limit
        });
    };

    markAsRead = async (notificationId: string) => {
        return this.post<Notification>(`${API_CONFIG.NOTIFICATIONS}/${notificationId}/read`, {});
    };

    markAllAsRead = async () => {
        return this.post<{ markedCount: number; message: string }>(`${API_CONFIG.NOTIFICATIONS}/mark-all-read`, {});
    };
}

export default NotificationService;
