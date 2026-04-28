import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Home({ onLogin }) {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('serviceFinder_currentUser'));

  // Auth form state
  const [isLogin, setIsLogin] = useState(true);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleAuth = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    let users = JSON.parse(localStorage.getItem('serviceFinder_users')) || [];

    if (isLogin) {
      const user = users.find(u => u.phone === phone && u.password === password);
      if (user) {
        localStorage.setItem('serviceFinder_currentUser', JSON.stringify(user));
        setSuccess(`Қош келдіңіз, ${user.name}!`);
        setTimeout(() => { 
          if (onLogin) onLogin(user); 
          if (user.role === 'admin') navigate('/admin');
          else if (user.role === 'worker') navigate('/profile');
          else navigate('/services');
        }, 800);
      } else {
        setError('Телефон немесе құпия сөз қате');
      }
    } else {
      if (!name.trim()) {
        setError('Аты-жөніңізді енгізіңіз');
        return;
      }
      if (users.find(u => u.phone === phone)) {
        setError('Бұл телефон нөмірі тіркелген');
        return;
      }
      const newUser = { id: Date.now(), name, phone, password, role: 'client' };
      users.push(newUser);
      localStorage.setItem('serviceFinder_users', JSON.stringify(users));
      localStorage.setItem('serviceFinder_currentUser', JSON.stringify(newUser));
      setSuccess('Тіркелу сәтті! Жүйеге кірудеміз...');
      setTimeout(() => { if (onLogin) onLogin(newUser); navigate('/services'); }, 800);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('serviceFinder_currentUser');
    window.location.reload();
  };

  return (
    <section>
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-badge">🛠️ Жергілікті қызмет табу платформасы</div>
        <h1 className="hero-title">
          Үздік мамандар.<br />
          <span className="hero-highlight">Тез әрі сенімді.</span>
        </h1>
        <p className="hero-subtitle">
          Сантехник, электрик немесе тазалық қызметі қажет пе? Жергілікті мамандарды тауып, бағалаңыз!
        </p>
      </div>

      {/* Features */}
      <div className="features-grid">
        <div className="feature-card">
          <div className="feature-icon">🔍</div>
          <h3>Қызмет таңдау</h3>
          <p>Өзіңізге қажетті маманды түрлі категориялар бойынша табыңыз</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">💼</div>
          <h3>Маман болу</h3>
          <p>Өз қызметіңізді ұсынып, жүйеде маман ретінде жұмыс жасаңыз</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">⭐</div>
          <h3>Рейтинг жүйесі</h3>
          <p>Мамандарды бағалаңыз және пікір қалдырып, басқаларға көмектесіңіз</p>
        </div>
      </div>

      {/* Auth or User Panel */}
      <div className="home-auth-section">
        {currentUser ? (
          <div className="user-welcome-card">
            <div className="user-avatar-large">👤</div>
            <h2>Қош келдіңіз, {currentUser.name}!</h2>
            <p className="page-text" style={{ textAlign: 'center' }}>
              Сіздің рөліңіз: <strong>{currentUser.role === 'worker' ? 'Маман (Қызмет көрсетуші)' : 'Клиент'}</strong>
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              {currentUser.role !== 'worker' && (
                <button className="button" onClick={() => navigate('/services')}>
                  🔍 Маман іздеу
                </button>
              )}
              {currentUser.role === 'client' && (
                <button className="button outline" onClick={() => navigate('/register-worker')}>
                  💼 Маман ретінде тіркелу
                </button>
              )}
              {currentUser.role === 'admin' && (
                <button className="button outline" onClick={() => navigate('/admin')}>
                  ⚙️ Admin Panel
                </button>
              )}
              <button className="button danger" onClick={handleLogout}>
                Шығу
              </button>
            </div>
          </div>
        ) : (
          <div className="auth-home-card">
            <h2 className="auth-home-title">
              {isLogin ? '🔐 Жүйеге кіру' : '📝 Тіркелу'}
            </h2>
            <p className="page-text" style={{ textAlign: 'center', marginBottom: '20px' }}>
              Жүйеге кіріп, қызметтерді іздей бастаңыз
            </p>

            <div className="auth-tabs">
              <button
                type="button"
                className={`tab ${isLogin ? 'active' : ''}`}
                onClick={() => { setIsLogin(true); setError(''); setSuccess(''); }}
              >
                Кіру
              </button>
              <button
                type="button"
                className={`tab ${!isLogin ? 'active' : ''}`}
                onClick={() => { setIsLogin(false); setError(''); setSuccess(''); }}
              >
                Тіркелу
              </button>
            </div>

            {error && <p className="error-msg">{error}</p>}
            {success && <p className="success-msg">{success}</p>}

            <form onSubmit={handleAuth} className="auth-form">
              {!isLogin && (
                <div className="form-group">
                  <label className="form-label">Аты-жөніңіз</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Мысалы: Асанәлі"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                  />
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Телефон нөмірі</label>
                <input
                  type="tel"
                  className="input-field"
                  placeholder="+7 (7XX) XXX-XX-XX"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Құпия сөз</label>
                <input
                  type="password"
                  className="input-field"
                  placeholder="Құпия сөзіңіз"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="button auth-submit-btn">
                {isLogin ? 'Кіру' : 'Тіркелу'}
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}

export default Home;
