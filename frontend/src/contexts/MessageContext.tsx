import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import messageService, { InternalMessage } from '../services/messageService';

interface MessageContextType {
  messages: InternalMessage[];
  unreadCount: number;
  isLoading: boolean;
  loadMessages: () => Promise<void>;
  loadUnreadCount: () => Promise<void>;
  markAsRead: (messageId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
}

const MessageContext = createContext<MessageContextType | undefined>(undefined);

export const useMessages = () => {
  const context = useContext(MessageContext);
  if (!context) {
    throw new Error('useMessages must be used within a MessageProvider');
  }
  return context;
};

interface MessageProviderProps {
  children: ReactNode;
}

export const MessageProvider: React.FC<MessageProviderProps> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [messages, setMessages] = useState<InternalMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const loadMessages = async () => {
    if (!isAuthenticated) return;
    
    try {
      setIsLoading(true);
      const response = await messageService.getMessages({ limit: 10 });
      setMessages(response.data.messages);
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error('Erreur lors du chargement des messages:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadUnreadCount = async () => {
    if (!isAuthenticated) return;
    
    try {
      const count = await messageService.getUnreadCount();
      setUnreadCount(count);
    } catch (error) {
      console.error('Erreur lors du chargement du nombre de messages non lus:', error);
    }
  };

  const markAsRead = async (messageId: string) => {
    try {
      await messageService.markAsRead(messageId);
      setMessages(prev => prev.map(msg => 
        msg.id === messageId 
          ? { ...msg, isRead: true, readAt: new Date().toISOString() }
          : msg
      ));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Erreur lors de la mise à jour du message:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await messageService.markAllAsRead();
      setMessages(prev => prev.map(msg => ({ ...msg, isRead: true, readAt: new Date().toISOString() })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Erreur lors de la mise à jour des messages:', error);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadUnreadCount();
      // Charger les messages toutes les 30 secondes
      const interval = setInterval(() => {
        loadUnreadCount();
      }, 30000);
      return () => clearInterval(interval);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  return (
    <MessageContext.Provider
      value={{
        messages,
        unreadCount,
        isLoading,
        loadMessages,
        loadUnreadCount,
        markAsRead,
        markAllAsRead
      }}
    >
      {children}
    </MessageContext.Provider>
  );
};

