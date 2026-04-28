import { useState } from 'react';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import Button from '../components/Button';

function Notifications() {
  const { 
    notifications, 
    markNotificationAsRead, 
    markAllNotificationsAsRead, 
    deleteNotification,
    getUserNotifications,
    getUnreadCount,
    canAccessNotifications 
  } = useNotification();
  
  const { user } = useAuth();
  const [filter, setFilter] = useState('all'); // all, read, unread

  const userNotifications = getUserNotifications(user?.id || 1);
  
  const filteredNotifications = userNotifications.filter(notif => {
    if (filter === 'read') return notif.is_read;
    if (filter === 'unread') return !notif.is_read;
    return true;
  });

  const handleMarkAsRead = (notificationId) => {
    if (canAccessNotifications(user?.id || 1, notificationId)) {
      markNotificationAsRead(notificationId);
    }
  };

  const handleDelete = (notificationId) => {
    if (canAccessNotifications(user?.id || 1, notificationId)) {
      deleteNotification(notificationId);
    }
  };

  const handleMarkAllAsRead = () => {
    markAllNotificationsAsRead(user?.id || 1);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('kk-KZ') + ' ' + date.toLocaleTimeString('kk-KZ', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const unreadCount = getUnreadCount(user?.id || 1);

  return (
    <section>
      <h2 className="page-title">Хабарламалар</h2>
      <p className="page-text">
        Сізде {unreadCount} оқылмаған хабарлама бар
      </p>

      <Card title="Хабарламаларды басқару" text="Өзіңізге келген хабарламалар">
        {/* Фильтрлер */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
            <button
              onClick={() => setFilter('all')}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: 'none',
                background: filter === 'all' ? 'var(--primary)' : 'var(--bg-soft)',
                color: filter === 'all' ? 'white' : 'var(--text)'
              }}
            >
              Барлығы ({userNotifications.length})
            </button>
            <button
              onClick={() => setFilter('unread')}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: 'none',
                background: filter === 'unread' ? 'var(--primary)' : 'var(--bg-soft)',
                color: filter === 'unread' ? 'white' : 'var(--text)'
              }}
            >
              Оқылмаған ({unreadCount})
            </button>
            <button
              onClick={() => setFilter('read')}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: 'none',
                background: filter === 'read' ? 'var(--primary)' : 'var(--bg-soft)',
                color: filter === 'read' ? 'white' : 'var(--text)'
              }}
            >
              Оқылған ({userNotifications.length - unreadCount})
            </button>
          </div>
          
          {unreadCount > 0 && (
            <Button onClick={handleMarkAllAsRead} style={{ fontSize: '0.9rem' }}>
              Барлығын оқылған деп белгілеу
            </Button>
          )}
        </div>

        {/* Хабарламалар тізімі */}
        <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
          {filteredNotifications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--muted)' }}>
              {filter === 'unread' ? 'Оқылмаған хабарламалар жоқ' : 
               filter === 'read' ? 'Оқылған хабарламалар жоқ' : 
               'Хабарламалар жоқ'}
            </div>
          ) : (
            filteredNotifications.map(notification => (
              <div
                key={notification.id}
                style={{
                  border: notification.is_read ? '1px solid var(--border)' : '2px solid var(--primary)',
                  borderRadius: '8px',
                  padding: '16px',
                  marginBottom: '12px',
                  background: notification.is_read ? 'var(--bg-soft)' : 'rgba(99, 102, 241, 0.1)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <h4 style={{ margin: 0, color: notification.is_read ? 'var(--text)' : 'var(--primary)' }}>
                    {notification.title}
                    {!notification.is_read && (
                      <span style={{ 
                        background: 'var(--primary)', 
                        color: 'white', 
                        padding: '2px 6px', 
                        borderRadius: '4px', 
                        fontSize: '0.7rem',
                        marginLeft: '8px'
                      }}>
                        Жаңа
                      </span>
                    )}
                  </h4>
                  <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                    {formatDate(notification.created_at)}
                  </span>
                </div>
                
                <p style={{ margin: '8px 0', lineHeight: '1.5' }}>
                  {notification.message}
                </p>
                
                <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                  {!notification.is_read && (
                    <Button 
                      onClick={() => handleMarkAsRead(notification.id)}
                      style={{ fontSize: '0.8rem', padding: '4px 8px' }}
                    >
                      ✓ Оқылған деп белгілеу
                    </Button>
                  )}
                  <Button 
                    onClick={() => handleDelete(notification.id)}
                    style={{ 
                      fontSize: '0.8rem', 
                      padding: '4px 8px',
                      background: 'var(--danger-color)'
                    }}
                  >
                    🗑️ Жою
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </section>
  );
}

export default Notifications;
