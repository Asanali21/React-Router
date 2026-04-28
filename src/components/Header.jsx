import { NavLink } from 'react-router-dom';
import { useAuth, roles } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

function Header() {
  const { isAuthenticated, user, logout } = useAuth();
  const { getUnreadCount, getUnreadMessageCount } = useNotification();

  const currentUserId = user?.id || 1;
  const unreadNotifications = getUnreadCount(currentUserId);
  const unreadMessages = getUnreadMessageCount(currentUserId);
  const totalUnread = unreadNotifications + unreadMessages;

  return (
    <header className="header">
      <h1 className="logo">QyzmetTap</h1>
      <nav className="nav">
        {isAuthenticated && (
          <>
            <NavLink to="/home" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Басты бет
            </NavLink>
            <NavLink to="/about" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Платформа туралы
            </NavLink>
            <NavLink to="/contact" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Байланыс
            </NavLink>
            <NavLink to="/notifications" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} style={{ position: 'relative' }}>
              Хабарламалар
              {totalUnread > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-8px',
                  right: '-8px',
                  background: 'var(--danger-color)',
                  color: 'white',
                  borderRadius: '50%',
                  width: '18px',
                  height: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.7rem',
                  fontWeight: 'bold'
                }}>
                  {totalUnread}
                </span>
              )}
            </NavLink>
            <NavLink to="/chat" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} style={{ position: 'relative' }}>
              Чат
              {unreadMessages > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-8px',
                  right: '-8px',
                  background: 'var(--primary)',
                  color: 'white',
                  borderRadius: '50%',
                  width: '18px',
                  height: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.7rem',
                  fontWeight: 'bold'
                }}>
                  {unreadMessages}
                </span>
              )}
            </NavLink>
            {user?.role === roles.CLIENT && (
              <NavLink to="/service-request" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                Өтінім
              </NavLink>
            )}
            {user?.role === roles.ADMIN && (
              <NavLink to="/admin" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                Әкімші
              </NavLink>
            )}
          </>
        )}
      </nav>
      <div className="user-section">
        {isAuthenticated ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
              {user?.email} ({user?.role})
            </span>
            <button onClick={logout} className="button" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
              Шығу
            </button>
          </div>
        ) : (
          <NavLink to="/login" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Кіру
          </NavLink>
        )}
      </div>
    </header>
  );
}

export default Header;
