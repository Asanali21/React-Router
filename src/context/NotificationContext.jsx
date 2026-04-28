import React, { createContext, useState, useContext, useEffect } from 'react';

const NotificationContext = createContext();

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  // Notifications құрылымы
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('notifications');
    return saved ? JSON.parse(saved) : [];
  });

  // Messages құрылымы  
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('messages');
    return saved ? JSON.parse(saved) : [];
  });

  // Қолданушы ID (кейіннен AuthContext-тен алу керек)
  const [currentUserId, setCurrentUserId] = useState(1);

  // Notifications жүйесі
  const addNotification = (userId, title, message) => {
    const notification = {
      id: Date.now(),
      user_id: userId,
      title,
      message,
      is_read: false,
      created_at: new Date().toISOString()
    };
    
    setNotifications(prev => [...prev, notification]);
  };

  const markNotificationAsRead = (notificationId) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId 
          ? { ...notif, is_read: true }
          : notif
      )
    );
  };

  const markAllNotificationsAsRead = (userId) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.user_id === userId 
          ? { ...notif, is_read: true }
          : notif
      )
    );
  };

  const deleteNotification = (notificationId) => {
    setNotifications(prev => prev.filter(notif => notif.id !== notificationId));
  };

  const getUserNotifications = (userId) => {
    return notifications.filter(notif => notif.user_id === userId);
  };

  const getUnreadCount = (userId) => {
    return notifications.filter(notif => 
      notif.user_id === userId && !notif.is_read
    ).length;
  };

  // Messages жүйесі
  const sendMessage = (senderId, receiverId, messageText) => {
    // Валидация
    if (!messageText || messageText.trim().length === 0) {
      throw new Error('Хабарлама бос болмауы керек');
    }
    if (messageText.length > 1000) {
      throw new Error('Хабарлама тым ұзын (максимум 1000 таңба)');
    }

    const message = {
      id: Date.now(),
      sender_id: senderId,
      receiver_id: receiverId,
      message_text: messageText.trim(),
      is_read: false,
      created_at: new Date().toISOString()
    };

    setMessages(prev => [...prev, message]);

    // Алушыға notification жіберу
    addNotification(receiverId, 'Жаңа хабарлама', `Сізге жаңа хабарлама келді`);

    return message;
  };

  const markMessageAsRead = (messageId) => {
    setMessages(prev => 
      prev.map(msg => 
        msg.id === messageId 
          ? { ...msg, is_read: true }
          : msg
      )
    );
  };

  const getChatHistory = (userId1, userId2) => {
    return messages.filter(msg => 
      (msg.sender_id === userId1 && msg.receiver_id === userId2) ||
      (msg.sender_id === userId2 && msg.receiver_id === userId1)
    ).sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  };

  const getUserMessages = (userId) => {
    return messages.filter(msg => 
      msg.sender_id === userId || msg.receiver_id === userId
    ).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  };

  const getUnreadMessageCount = (userId) => {
    return messages.filter(msg => 
      msg.receiver_id === userId && !msg.is_read
    ).length;
  };

  // Клиент-маман өтінім жүйесі
  const createServiceRequest = (clientId, workerId, serviceType, description = '') => {
    const requestId = Date.now();
    
    // Клиентке notification
    addNotification(clientId, 'Өтінім жіберілді', 
      `${serviceType} үшін өтініміңіз жіберілді. Жауап күтіңіз.`);
    
    // Маманга notification  
    addNotification(workerId, 'Жаңа өтінім', 
      `Жаңа ${serviceType} өтінімі келді. Тексеріңіз.`);
    
    // Алғашқы хабарлама жіберу
    let initialMessage = `Сәлем! Мен ${serviceType} қызметіне өтінім жібергенмін.`;
    if (description) {
      initialMessage += `\n\nМәселе сипаттамасы:\n${description}`;
    }

    sendMessage(clientId, workerId, initialMessage);

    return requestId;
  };

  // localStorage сақтау
  useEffect(() => {
    localStorage.setItem('notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('messages', JSON.stringify(messages));
  }, [messages]);

  // Қауіпсіздік тексеру
  const canAccessNotifications = (userId, notificationId) => {
    const notification = notifications.find(n => n.id === notificationId);
    return notification && notification.user_id === userId;
  };

  const canAccessMessage = (userId, messageId) => {
    const message = messages.find(m => m.id === messageId);
    return message && (message.sender_id === userId || message.receiver_id === userId);
  };

  return (
    <NotificationContext.Provider value={{
      // Notifications
      notifications,
      addNotification,
      markNotificationAsRead,
      markAllNotificationsAsRead,
      deleteNotification,
      getUserNotifications,
      getUnreadCount,
      canAccessNotifications,
      
      // Messages
      messages,
      sendMessage,
      markMessageAsRead,
      getChatHistory,
      getUserMessages,
      getUnreadMessageCount,
      canAccessMessage,
      
      // Service requests
      createServiceRequest,
      
      // Current user
      currentUserId,
      setCurrentUserId
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationProvider;
