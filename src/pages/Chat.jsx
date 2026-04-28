import { useState, useEffect, useRef } from 'react';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';
import Card from '../components/Card';
import Button from '../components/Button';

function Chat() {
  const { 
    messages, 
    sendMessage, 
    markMessageAsRead, 
    getChatHistory,
    getUserMessages,
    getUnreadMessageCount,
    canAccessMessage 
  } = useNotification();
  
  const { user } = useAuth();
  const location = useLocation();
  const [selectedUser, setSelectedUser] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [chatUsers, setChatUsers] = useState([]);
  const [serviceRequestInfo, setServiceRequestInfo] = useState(null);
  const messagesEndRef = useRef(null);

  // Қолданушылар тізімі - барлық қолданушылар
  const availableUsers = [
    { id: 1, name: 'Client', role: 'Client', email: 'client@example.com' },
    { id: 2, name: 'Маман 1', role: 'Worker', email: 'worker@example.com' },
    { id: 3, name: 'Маман 2', role: 'Worker', email: 'worker2@example.com' },
    { id: 4, name: 'Маман 3', role: 'Worker', email: 'worker3@example.com' },
    { id: 5, name: 'Admin', role: 'Admin', email: 'admin@example.com' }
  ];

  // Ағымдағы қолданушы ID-сін дұрыс аламыз
  const currentUserId = user?.id || 1;
  const currentUserRole = user?.role || 'Client';

  useEffect(() => {
    // ServiceRequest-тен келген деректерді өңдеу
    if (location.state?.selectedWorker) {
      const worker = location.state.selectedWorker;
      setSelectedUser(worker);
      setServiceRequestInfo(location.state.serviceRequest);
    }
  }, [location]);

  useEffect(() => {
    // Барлық хабарламалар тарихынан уникалды қолданушыларды табу
    const userMessages = getUserMessages(currentUserId);
    const historyUserIds = new Set(
      userMessages.map(msg => msg.sender_id === currentUserId ? msg.receiver_id : msg.sender_id)
    );

    // Хабарламаласқан, бірақ availableUsers ішінде жоқ қолданушыларды қосу
    const historyUsers = Array.from(historyUserIds).map(id => {
      const existing = availableUsers.find(u => u.id === id);
      if (existing) return null;
      return { id, name: `Клиент ${id.toString().slice(-4)}`, role: 'Client', email: 'unknown@example.com' };
    }).filter(Boolean);

    const allUsers = [...availableUsers, ...historyUsers];

    // Барлық басқа қолданушыларды көрсету (хабарламасыз болса да)
    const allOtherUsers = allUsers
      .filter(u => u.id !== currentUserId)
      .map(user => {
        const history = getChatHistory(currentUserId, user.id);
        const unreadCount = history.filter(msg => 
          msg.receiver_id === currentUserId && !msg.is_read
        ).length;
        
        return {
          ...user,
          lastMessage: history[history.length - 1],
          unreadCount,
          hasHistory: history.length > 0
        };
      });
      
    // Хабарламасы барларды және соңғы хабарлама уақыты бойынша сұрыптау
    allOtherUsers.sort((a, b) => {
      if (a.hasHistory && !b.hasHistory) return -1;
      if (!a.hasHistory && b.hasHistory) return 1;
      if (a.lastMessage && b.lastMessage) {
        return new Date(b.lastMessage.created_at) - new Date(a.lastMessage.created_at);
      }
      return 0;
    });
    
    setChatUsers(allOtherUsers);
  }, [messages, currentUserId]);

  useEffect(() => {
    // Төменгі жаққа скроллау
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedUser]);

  const handleSendMessage = () => {
    if (!selectedUser || !messageText.trim()) return;

    try {
      sendMessage(currentUserId, selectedUser.id, messageText);
      setMessageText('');
    } catch (error) {
      alert(error.message);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    
    // Оқылмаған хабарламаларды оқылған деп белгілеу
    const chatHistory = getChatHistory(currentUserId, user.id);
    chatHistory.forEach(msg => {
      if (msg.receiver_id === currentUserId && !msg.is_read) {
        markMessageAsRead(msg.id);
      }
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      return 'Жақында';
    } else if (diffInHours < 24) {
      return date.toLocaleTimeString('kk-KZ', { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString('kk-KZ');
    }
  };

  const chatHistory = selectedUser ? getChatHistory(currentUserId, selectedUser.id) : [];
  const totalUnreadCount = getUnreadMessageCount(currentUserId);

  return (
    <section>
      <h2 className="page-title">Чат</h2>
      <p className="page-text">
        Сізде {totalUnreadCount} оқылмаған хабарлама бар
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '20px', height: '600px' }}>
        {/* Қолданушылар тізімі */}
        <Card title="Барлық қолданушылар" text="Чат бастау үшін қолданушыны таңдаңыз">
          <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
            {chatUsers.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--muted)' }}>
                Басқа қолданушылар жоқ
              </div>
            ) : (
              chatUsers.map(chatUser => (
                <div
                  key={chatUser.id}
                  onClick={() => handleSelectUser(chatUser)}
                  style={{
                    padding: '12px',
                    borderRadius: '8px',
                    marginBottom: '8px',
                    cursor: 'pointer',
                    background: selectedUser?.id === chatUser.id ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'var(--bg-soft)',
                    color: selectedUser?.id === chatUser.id ? 'white' : 'var(--text)',
                    border: selectedUser?.id === chatUser.id ? '2px solid #667eea' : '1px solid var(--border)',
                    transition: 'all 0.2s',
                    transform: selectedUser?.id === chatUser.id ? 'scale(1.02)' : 'scale(1)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: selectedUser?.id === chatUser.id 
                          ? 'rgba(255,255,255,0.2)' 
                          : chatUser.role === 'Admin' 
                            ? 'linear-gradient(135deg, #dc3545 0%, #c82333 100%)'
                            : chatUser.role === 'Worker'
                            ? 'linear-gradient(135deg, #28a745 0%, #20c997 100%)'
                            : 'linear-gradient(135deg, #007bff 0%, #0056b3 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.9rem',
                        fontWeight: 'bold',
                        color: selectedUser?.id === chatUser.id ? 'white' : 'white'
                      }}>
                        {chatUser.name[0].toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>{chatUser.name}</div>
                        <div style={{ 
                          fontSize: '0.8rem', 
                          opacity: selectedUser?.id === chatUser.id ? 0.9 : 0.7,
                          color: selectedUser?.id === chatUser.id ? 'white' : 'inherit'
                        }}>
                          {chatUser.role}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {!chatUser.hasHistory && (
                        <span style={{
                          background: selectedUser?.id === chatUser.id ? 'rgba(255,255,255,0.2)' : '#28a745',
                          color: 'white',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          fontSize: '0.6rem',
                          fontWeight: 'bold'
                        }}>
                          ЖАҢА
                        </span>
                      )}
                      {chatUser.unreadCount > 0 && (
                        <span style={{
                          background: selectedUser?.id === chatUser.id ? 'rgba(255,255,255,0.2)' : 'var(--danger-color)',
                          color: 'white',
                          padding: '2px 6px',
                          borderRadius: '50%',
                          fontSize: '0.7rem',
                          minWidth: '20px',
                          textAlign: 'center',
                          fontWeight: 'bold'
                        }}>
                          {chatUser.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {chatUser.lastMessage && (
                    <div style={{ 
                      fontSize: '0.8rem', 
                      marginTop: '8px',
                      opacity: selectedUser?.id === chatUser.id ? 0.9 : 0.6,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      color: selectedUser?.id === chatUser.id ? 'white' : 'inherit'
                    }}>
                      {chatUser.lastMessage.message_text}
                    </div>
                  )}
                  
                  {chatUser.lastMessage && (
                    <div style={{ 
                      fontSize: '0.7rem', 
                      marginTop: '4px', 
                      opacity: 0.6,
                      color: selectedUser?.id === chatUser.id ? 'white' : 'inherit'
                    }}>
                      {formatDate(chatUser.lastMessage.created_at)}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Чат терезесі */}
        <div style={{ 
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          overflow: 'hidden',
          height: '600px',
          display: 'flex',
          flexDirection: 'column'
        }}>
          {/* Чат басы */}
          <div style={{
            padding: '16px 20px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            borderBottom: '1px solid #e0e0e0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.2rem',
                fontWeight: 'bold'
              }}>
                {selectedUser ? selectedUser.name[0].toUpperCase() : '?'}
              </div>
              <div>
                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                  {selectedUser ? selectedUser.name : 'Қолданушыны таңдаңыз'}
                </div>
                {selectedUser && (
                  <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>
                    {selectedUser.role} • Онлайн
                    {serviceRequestInfo && ` • ${serviceRequestInfo.service}`}
                  </div>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              {serviceRequestInfo && (
                <div style={{
                  background: 'rgba(255,255,255,0.2)',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '0.7rem',
                  fontWeight: 'bold'
                }}>
                  📋 Өтінім
                </div>
              )}
              <button style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'white'
              }}>
                📞
              </button>
              <button style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'white'
              }}>
                📹
              </button>
            </div>
          </div>

          {selectedUser ? (
            <>
              {/* Хабарламалар тарихы */}
              <div style={{ 
                flex: 1, 
                overflowY: 'auto', 
                padding: '20px',
                background: '#f8f9fa',
                backgroundImage: 'linear-gradient(to bottom, #f8f9fa, #e9ecef)',
                display: 'flex',
                flexDirection: 'column'
              }}>
                {chatHistory.length === 0 ? (
                  <div style={{ 
                    textAlign: 'center', 
                    padding: '60px 20px', 
                    color: '#6c757d',
                    fontSize: '1.1rem'
                  }}>
                    <div style={{ fontSize: '3rem', marginBottom: '16px' }}>💬</div>
                    {serviceRequestInfo ? (
                      <>
                        <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>
                          {serviceRequestInfo.service} өтінімі жіберілді
                        </div>
                        <div style={{ fontSize: '0.9rem', marginBottom: '16px', opacity: 0.8 }}>
                          {serviceRequestInfo.description}
                        </div>
                        <div style={{ fontSize: '0.9rem', opacity: 0.7 }}>
                          Төменде хабарлама жіберіп сөйлесе аласыз
                        </div>
                      </>
                    ) : (
                      <>
                        <div>Осы қолданушымен әлі хабарламаламасыз</div>
                        <div style={{ fontSize: '0.9rem', marginTop: '8px', opacity: 0.7 }}>
                          Бірінші хабарламаны жіберіңіз
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <>
                    {/* Күн бөлгіш */}
                    <div style={{
                      textAlign: 'center',
                      margin: '20px 0',
                      position: 'relative'
                    }}>
                      <div style={{
                        background: 'rgba(255,255,255,0.8)',
                        padding: '4px 12px',
                        borderRadius: '12px',
                        fontSize: '0.8rem',
                        color: '#6c757d',
                        display: 'inline-block',
                        border: '1px solid #dee2e6'
                      }}>
                        Бүгін
                      </div>
                    </div>
                    
                    {chatHistory.map((message, index) => (
                      <div key={message.id}>
                                                
                        {/* Уақыт белгісі */}
                        {index === 0 || new Date(message.created_at).getHours() !== new Date(chatHistory[index-1].created_at).getHours() ? (
                          <div style={{
                            textAlign: 'center',
                            margin: '16px 0',
                            fontSize: '0.75rem',
                            color: '#6c757d',
                            fontWeight: '500'
                          }}>
                            {new Date(message.created_at).toLocaleTimeString('kk-KZ', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </div>
                        ) : null}
                        
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: message.sender_id === currentUserId ? 'flex-end' : 'flex-start',
                            marginBottom: '16px',
                            width: '100%',
                            alignItems: 'flex-end'
                          }}
                        >
                          {/* Аватар (тек қарсы жақта) */}
                          {message.sender_id !== currentUserId && (
                            <div style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.8rem',
                              fontWeight: 'bold',
                              color: 'white',
                              marginRight: '8px',
                              flexShrink: 0
                            }}>
                              {selectedUser.name[0].toUpperCase()}
                            </div>
                          )}
                          
                          <div style={{ maxWidth: '65%' }}>
                            {/* Аты (тек қарсы жақта) */}
                            {message.sender_id !== currentUserId && (
                              <div style={{
                                fontSize: '0.8rem',
                                color: '#6c757d',
                                marginBottom: '4px',
                                marginLeft: '4px'
                              }}>
                                {selectedUser.name}
                              </div>
                            )}
                            
                            {/* Хабарлама қорабы */}
                            <div
                              style={{
                                padding: '12px 16px',
                                borderRadius: message.sender_id === currentUserId ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                                background: message.sender_id === currentUserId 
                                  ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
                                  : 'white',
                                color: message.sender_id === currentUserId ? 'white' : '#212529',
                                wordBreak: 'break-word',
                                boxShadow: message.sender_id === currentUserId 
                                  ? '0 2px 8px rgba(102, 126, 234, 0.3)' 
                                  : '0 2px 8px rgba(0,0,0,0.1)',
                                border: message.sender_id === currentUserId ? 'none' : '1px solid #e9ecef',
                                position: 'relative'
                              }}
                            >
                              <div style={{ 
                                fontSize: '0.95rem',
                                lineHeight: '1.5',
                                whiteSpace: 'pre-wrap'
                              }}>
                                {message.message_text}
                              </div>
                              
                              {/* Уақыт және оқу белгісі */}
                              <div style={{ 
                                fontSize: '0.7rem', 
                                marginTop: '6px', 
                                opacity: 0.8,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: message.sender_id === currentUserId ? 'flex-end' : 'flex-start',
                                gap: '4px'
                              }}>
                                <span>{formatDate(message.created_at)}</span>
                                {message.sender_id === currentUserId && (
                                  <>
                                    {!message.is_read ? (
                                      <span style={{ fontSize: '0.9rem' }}>🔵</span>
                                    ) : (
                                      <span style={{ fontSize: '0.9rem' }}>✓✓</span>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          {/* Аватар (тек өз жағында) */}
                          {message.sender_id === currentUserId && (
                            <div style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              background: 'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.8rem',
                              fontWeight: 'bold',
                              color: 'white',
                              marginLeft: '8px',
                              flexShrink: 0
                            }}>
                              {user?.email[0].toUpperCase()}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Хабарлама жіберу формасы */}
              <div style={{
                padding: '16px 20px',
                background: 'white',
                borderTop: '1px solid #e9ecef',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                {/* Қосымша батырмалар */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <button style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '1.2rem',
                    cursor: 'pointer',
                    padding: '8px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    📎
                  </button>
                  <button style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '1.2rem',
                    cursor: 'pointer',
                    padding: '8px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    😊
                  </button>
                  <div style={{ flex: 1 }}></div>
                  <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>
                    {messageText.length}/1000
                  </div>
                </div>
                
                {/* Негізгі форма */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
                  <div style={{ flex: 1, position: 'relative' }}>
                    <textarea
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Хабарлама енгізіңіз..."
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        borderRadius: '20px',
                        border: '1px solid #e9ecef',
                        resize: 'none',
                        fontSize: '0.95rem',
                        lineHeight: '1.4',
                        minHeight: '44px',
                        maxHeight: '120px',
                        fontFamily: 'inherit',
                        outline: 'none',
                        transition: 'border-color 0.2s'
                      }}
                      rows={1}
                      maxLength={1000}
                    />
                  </div>
                  <button
                    onClick={handleSendMessage}
                    disabled={!messageText.trim()}
                    style={{
                      background: messageText.trim() 
                        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
                        : '#e9ecef',
                      border: 'none',
                      borderRadius: '50%',
                      width: '44px',
                      height: '44px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: messageText.trim() ? 'pointer' : 'not-allowed',
                      color: messageText.trim() ? 'white' : '#6c757d',
                      fontSize: '1.2rem',
                      transition: 'all 0.2s',
                      boxShadow: messageText.trim() ? '0 4px 12px rgba(102, 126, 234, 0.3)' : 'none'
                    }}
                  >
                    ➤
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              height: '100%',
              color: '#6c757d',
              background: '#f8f9fa'
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '4rem', marginBottom: '20px' }}>💬</div>
                <div style={{ fontSize: '1.2rem', fontWeight: '500', marginBottom: '8px' }}>
                  Чат бастау үшін қолданушыны таңдаңыз
                </div>
                <div style={{ fontSize: '0.9rem', opacity: 0.7 }}>
                  Сол жақтағы тізімнен қолданушыны таңдап, хабарлама жібере аласыз
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Chat;
