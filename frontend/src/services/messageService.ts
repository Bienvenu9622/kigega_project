import api from './api';

export interface InternalMessage {
  id: string;
  userId: string;
  type: 'weekly_report' | 'daily_summary' | 'budget_alert' | 'system' | 'info';
  title: string;
  content: string;
  isRead: boolean;
  readAt: string | null;
  metadata?: {
    weeklyTotal?: number;
    startDate?: string;
    endDate?: string;
    expenseCount?: number;
    [key: string]: any;
  };
  createdAt: string;
  updatedAt: string;
}

export interface MessagesResponse {
  success: boolean;
  data: {
    messages: InternalMessage[];
    total: number;
    unreadCount: number;
    hasMore: boolean;
  };
}

export interface UnreadCountResponse {
  success: boolean;
  data: {
    unreadCount: number;
  };
}

class MessageService {
  async getMessages(options?: {
    type?: string;
    isRead?: string;
    limit?: number;
    offset?: number;
  }): Promise<MessagesResponse> {
    const params = new URLSearchParams();
    if (options?.type) params.append('type', options.type);
    if (options?.isRead !== undefined) params.append('isRead', options.isRead);
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.offset) params.append('offset', options.offset.toString());

    const response = await api.get<MessagesResponse>(`/messages?${params.toString()}`);
    return response.data;
  }

  async getUnreadCount(): Promise<number> {
    const response = await api.get<UnreadCountResponse>('/messages/unread-count');
    return response.data.data.unreadCount;
  }

  async markAsRead(messageId: string): Promise<void> {
    await api.put(`/messages/${messageId}/read`);
  }

  async markAllAsRead(): Promise<{ updatedCount: number }> {
    const response = await api.put<{ success: boolean; data: { updatedCount: number } }>('/messages/read-all');
    return response.data.data;
  }
}

const messageService = new MessageService();
export default messageService;

