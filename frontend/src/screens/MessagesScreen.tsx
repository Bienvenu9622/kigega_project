import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import messageService, { InternalMessage } from '../services/messageService';
import { Icons } from '../utils/icons';
import Layout from '../components/Layout';
import './MessagesScreen.css';

const MessagesScreen: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [messages, setMessages] = useState<InternalMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'unread' | 'weekly_report'>('all');
  const [selectedMessage, setSelectedMessage] = useState<InternalMessage | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      loadMessages();
      loadUnreadCount();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, filter]);

  const loadMessages = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await messageService.getMessages({
        type: filter === 'weekly_report' ? 'weekly_report' : undefined,
        isRead: filter === 'unread' ? 'false' : undefined,
        limit: 50
      });
      setMessages(response.data.messages);
      setUnreadCount(response.data.unreadCount);
    } catch (err: any) {
      console.error('Erreur lors du chargement des messages:', err);
      setError(err.response?.data?.error?.message || 'Erreur lors du chargement des messages');
    } finally {
      setIsLoading(false);
    }
  };

  const loadUnreadCount = async () => {
    try {
      const count = await messageService.getUnreadCount();
      setUnreadCount(count);
    } catch (err) {
      console.error('Erreur lors du chargement du nombre de messages non lus:', err);
    }
  };

  const handleMarkAsRead = async (messageId: string) => {
    try {
      await messageService.markAsRead(messageId);
      setMessages(prev => prev.map(msg => 
        msg.id === messageId 
          ? { ...msg, isRead: true, readAt: new Date().toISOString() }
          : msg
      ));
      setUnreadCount(prev => Math.max(0, prev - 1));
      if (selectedMessage?.id === messageId) {
        setSelectedMessage({ ...selectedMessage, isRead: true, readAt: new Date().toISOString() });
      }
    } catch (err: any) {
      console.error('Erreur lors de la mise à jour du message:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const { updatedCount } = await messageService.markAllAsRead();
      setMessages(prev => prev.map(msg => ({ ...msg, isRead: true, readAt: new Date().toISOString() })));
      setUnreadCount(0);
      if (selectedMessage && !selectedMessage.isRead) {
        setSelectedMessage({ ...selectedMessage, isRead: true, readAt: new Date().toISOString() });
      }
    } catch (err: any) {
      console.error('Erreur lors de la mise à jour des messages:', err);
    }
  };

  const handleMessageClick = (message: InternalMessage) => {
    setSelectedMessage(message);
    if (!message.isRead) {
      handleMarkAsRead(message.id);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return `Aujourd'hui à ${date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (days === 1) {
      return `Hier à ${date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (days < 7) {
      return `Il y a ${days} jours`;
    } else {
      return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'weekly_report':
        return Icons.BarChart;
      case 'daily_summary':
        return Icons.Calendar;
      case 'budget_alert':
        return Icons.AlertCircle;
      default:
        return Icons.Info;
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <Layout>
      <div className="messages-screen">
      <div className="messages-container">
        <div className="messages-header">
          <h1>Messages</h1>
          {unreadCount > 0 && (
            <button className="mark-all-read-btn" onClick={handleMarkAllAsRead}>
              Tout marquer comme lu ({unreadCount})
            </button>
          )}
        </div>

        <div className="messages-filters">
          <button 
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            Tous
          </button>
          <button 
            className={`filter-btn ${filter === 'unread' ? 'active' : ''}`}
            onClick={() => setFilter('unread')}
          >
            Non lus ({unreadCount})
          </button>
          <button 
            className={`filter-btn ${filter === 'weekly_report' ? 'active' : ''}`}
            onClick={() => setFilter('weekly_report')}
          >
            Rapports hebdomadaires
          </button>
        </div>

        {error && (
          <div className="messages-error">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="messages-loading">
            Chargement des messages...
          </div>
        ) : messages.length === 0 ? (
          <div className="messages-empty">
            <div className="empty-icon">
              {React.createElement(Icons.Mail as React.ComponentType<any>, { style: { fontSize: '64px', color: '#ccc' } })}
            </div>
            <p>Aucun message</p>
            <p className="empty-subtitle">
              {filter === 'unread' 
                ? 'Vous n\'avez pas de messages non lus'
                : filter === 'weekly_report'
                ? 'Aucun rapport hebdomadaire disponible'
                : 'Vous n\'avez pas encore de messages'}
            </p>
          </div>
        ) : (
          <div className="messages-list">
            {messages.map((message) => {
              const IconComponent = getTypeIcon(message.type);
              return (
                <div
                  key={message.id}
                  className={`message-item ${!message.isRead ? 'unread' : ''} ${selectedMessage?.id === message.id ? 'selected' : ''}`}
                  onClick={() => handleMessageClick(message)}
                >
                  <div className="message-icon">
                    {React.createElement(IconComponent as React.ComponentType<any>, { className: 'icon' })}
                  </div>
                  <div className="message-content">
                    <div className="message-header">
                      <h3 className="message-title">{message.title}</h3>
                      {!message.isRead && <span className="unread-badge">Nouveau</span>}
                    </div>
                    <p className="message-preview">
                      {message.content.replace(/<[^>]*>/g, '').substring(0, 100)}...
                    </p>
                    <span className="message-date">{formatDate(message.createdAt)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedMessage && (
        <div className="message-detail">
          <div className="message-detail-header">
            <button className="close-btn" onClick={() => setSelectedMessage(null)}>
              {React.createElement(Icons.X as React.ComponentType<any>)}
            </button>
            <h2>{selectedMessage.title}</h2>
            <span className="message-detail-date">{formatDate(selectedMessage.createdAt)}</span>
          </div>
          <div className="message-detail-content">
            <div dangerouslySetInnerHTML={{ __html: selectedMessage.content.replace(/\n/g, '<br>') }} />
            {selectedMessage.metadata && selectedMessage.metadata.weeklyTotal !== undefined && (
              <div className="message-metadata">
                <h4>Détails du rapport</h4>
                <p><strong>Total:</strong> {selectedMessage.metadata.weeklyTotal?.toFixed(2)}€</p>
                <p><strong>Période:</strong> {selectedMessage.metadata.startDate} au {selectedMessage.metadata.endDate}</p>
                <p><strong>Nombre de transactions:</strong> {selectedMessage.metadata.expenseCount || 0}</p>
              </div>
            )}
          </div>
        </div>
      )}
      </div>
    </Layout>
  );
};

export default MessagesScreen;

