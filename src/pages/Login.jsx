import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, roles } from '../context/AuthContext';
import Card from '../components/Card';
import Button from '../components/Button';

function Login() {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState(roles.CLIENT);
  const [tab, setTab] = useState('login');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (!email.trim()) {
      alert('Email енгізіңіз');
      return;
    }
    login(email, role);
    navigate('/home');
  };

  const handleRegister = (e) => {
    e.preventDefault();
    if (!email.trim()) {
      alert('Email енгізіңіз');
      return;
    }
    // Тіркелу логикасы - қазір сол кіру логикасымен бірдей
    login(email, role);
    navigate('/home');
  };

  return (
    <section>
      <h2 className="page-title">QyzmetTap</h2>
      <p className="page-text">Жергілікті қызметтер платформасына кіру немесе тіркелу</p>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <button
          onClick={() => setTab('login')}
          style={{
            flex: 1,
            padding: '10px',
            borderRadius: '8px',
            border: 'none',
            background: tab === 'login' ? 'var(--primary)' : 'var(--bg-soft)',
            color: tab === 'login' ? 'white' : 'var(--text)',
            fontWeight: '600'
          }}
        >
          Кіру
        </button>
        <button
          onClick={() => setTab('register')}
          style={{
            flex: 1,
            padding: '10px',
            borderRadius: '8px',
            border: 'none',
            background: tab === 'register' ? 'var(--primary)' : 'var(--bg-soft)',
            color: tab === 'register' ? 'white' : 'var(--text)',
            fontWeight: '600'
          }}
        >
          Тіркелу
        </button>
      </div>

      {tab === 'login' ? (
        <>
          <div className="grid">
            <Card title="Демо-клиент" text="Жай ғана клиент рөлімен кіру">
              <Button onClick={() => { setEmail('client@example.com'); setRole(roles.CLIENT); }}>
                Client рөлін таңдау
              </Button>
            </Card>
            <Card title="Демо-маман" text="Маман (Worker) рөлімен кіру">
              <Button onClick={() => { setEmail('worker@example.com'); setRole(roles.WORKER); }}>
                Worker рөлін таңдау
              </Button>
            </Card>
            <Card title="Демо-әкімші" text="Әкімші (Admin) рөлімен кіру">
              <Button onClick={() => { setEmail('admin@example.com'); setRole(roles.ADMIN); }}>
                Admin рөлін таңдау
              </Button>
            </Card>
          </div>

          <Card title="Кіру формасы" text="Email мен рөлді енгізіп кіріңіз">
            <form onSubmit={handleLogin} style={{ marginTop: '12px' }}>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px',
                  marginBottom: '10px',
                  borderRadius: '6px',
                  border: '1px solid var(--border)'
                }}
              />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px',
                  marginBottom: '12px',
                  borderRadius: '6px',
                  border: '1px solid var(--border)'
                }}
              >
                <option value={roles.CLIENT}>Client</option>
                <option value={roles.WORKER}>Worker</option>
                <option value={roles.ADMIN}>Admin</option>
              </select>
              <Button type="submit">Кіру</Button>
            </form>
          </Card>
        </>
      ) : (
        <Card title="Тіркелу формасы" text="Жаңа аккаунт құру үшін мәліметтерді енгізіңіз">
          <form onSubmit={handleRegister} style={{ marginTop: '12px' }}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: '100%',
                padding: '8px',
                marginBottom: '10px',
                borderRadius: '6px',
                border: '1px solid var(--border)'
              }}
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{
                width: '100%',
                padding: '8px',
                marginBottom: '12px',
                borderRadius: '6px',
                border: '1px solid var(--border)'
              }}
            >
              <option value={roles.CLIENT}>Client</option>
              <option value={roles.WORKER}>Worker</option>
            </select>
            <Button type="submit">Тіркелу</Button>
          </form>
        </Card>
      )}
    </section>
  );
}

export default Login;
