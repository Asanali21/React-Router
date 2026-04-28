import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function MarketAuth() {
  const [isLogin, setIsLogin] = useState(true);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleAuth = (e) => {
    e.preventDefault();
    setError('');
    
    let users = JSON.parse(localStorage.getItem('market_users')) || [];
    
    if (isLogin) {
      const user = users.find(u => u.phone === phone && u.password === password);
      if (user) {
        localStorage.setItem('market_currentUser', JSON.stringify(user));
        navigate('/marketplace');
      } else {
        setError('Телефон немесе құпия сөз қате');
      }
    } else {
      if (users.find(u => u.phone === phone)) {
        setError('Бұл телефон нөмірі тіркелген');
        return;
      }
      const newUser = { id: Date.now(), name, phone, password };
      users.push(newUser);
      localStorage.setItem('market_users', JSON.stringify(users));
      localStorage.setItem('market_currentUser', JSON.stringify(newUser));
      navigate('/marketplace');
    }
  };

  return (
    <div className="card" style={{ maxWidth: '400px', margin: '0 auto' }}>
      <div className="auth-tabs">
        <button type="button" className={`tab ${isLogin ? 'active' : ''}`} onClick={() => setIsLogin(true)}>Кіру</button>
        <button type="button" className={`tab ${!isLogin ? 'active' : ''}`} onClick={() => setIsLogin(false)}>Тіркелу</button>
      </div>
      <h2 className="page-title" style={{ textAlign: 'center', fontSize: '1.5rem' }}>
        {isLogin ? 'Жүйеге кіру' : 'Жаңа аккаунт ашу'}
      </h2>
      
      {error && <p className="error-msg">{error}</p>}
      
      <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>
        {!isLogin && (
          <input 
            type="text" 
            className="input-field" 
            placeholder="Аты-жөніңіз" 
            value={name} 
            onChange={e => setName(e.target.value)} 
            required 
          />
        )}
        <input 
          type="tel" 
          className="input-field" 
          placeholder="Телефон нөмірі" 
          value={phone} 
          onChange={e => setPhone(e.target.value)} 
          required 
        />
        <input 
          type="password" 
          className="input-field" 
          placeholder="Құпия сөз" 
          value={password} 
          onChange={e => setPassword(e.target.value)} 
          required 
        />
        <button type="submit" className="button" style={{ width: '100%' }}>
          {isLogin ? 'Кіру' : 'Тіркелу'}
        </button>
      </form>
    </div>
  );
}

export default MarketAuth;
