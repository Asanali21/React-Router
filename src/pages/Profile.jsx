import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Profile() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('serviceFinder_currentUser'));
  
  const [workerInfo, setWorkerInfo] = useState(null);
  const [serviceInfo, setServiceInfo] = useState(null);
  
  const [myClientOrders, setMyClientOrders] = useState([]);
  const [myWorkerOrders, setMyWorkerOrders] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [allServices, setAllServices] = useState([]);

  useEffect(() => {
    if (!currentUser) {
      navigate('/');
      return;
    }

    const users = JSON.parse(localStorage.getItem('serviceFinder_users')) || [];
    const services = JSON.parse(localStorage.getItem('serviceFinder_services')) || [];
    const workers = JSON.parse(localStorage.getItem('serviceFinder_workers')) || [];
    const orders = JSON.parse(localStorage.getItem('serviceFinder_orders')) || [];

    setAllUsers(users);
    setAllServices(services);

    if (currentUser.role === 'worker') {
      const myWorker = workers.find(w => w.user_id === currentUser.id);
      if (myWorker) {
        setWorkerInfo(myWorker);
        const myService = services.find(s => s.id === myWorker.service_id);
        if (myService) setServiceInfo(myService);
        
        const workerOrders = orders.filter(o => o.worker_id === myWorker.id);
        setMyWorkerOrders(workerOrders);
      }
    } else if (currentUser.role === 'client') {
      const clientOrders = orders.filter(o => o.client_id === currentUser.id);
      setMyClientOrders(clientOrders);
    }
  }, [currentUser, navigate]);

  const handleCompleteOrder = (orderId) => {
    const orders = JSON.parse(localStorage.getItem('serviceFinder_orders')) || [];
    const updated = orders.map(o => o.id === orderId ? { ...o, status: 'completed' } : o);
    localStorage.setItem('serviceFinder_orders', JSON.stringify(updated));
    setMyWorkerOrders(updated.filter(o => o.worker_id === workerInfo.id));
    alert('Тапсырыс "Орындалды" деп белгіленді!');
  };

  if (!currentUser) return null;

  return (
    <div className="profile-page">
      <h2 className="page-title">Жеке кабинет</h2>
      
      <div className="card" style={{ marginBottom: '30px', padding: '30px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div className="user-avatar-large" style={{ margin: 0 }}>👤</div>
            <div>
                <h3 style={{ margin: '0 0 5px 0', fontSize: '1.5rem' }}>{currentUser.name}</h3>
                <p style={{ margin: 0, color: 'var(--muted)', marginBottom: '8px' }}>📞 {currentUser.phone}</p>
                <span className="badge" style={{ backgroundColor: currentUser.role === 'worker' ? 'var(--primary)' : (currentUser.role === 'admin' ? 'var(--danger)' : 'var(--accent)') }}>
                  {currentUser.role === 'worker' ? 'Маман' : (currentUser.role === 'admin' ? 'Админ' : 'Клиент')}
                </span>
            </div>
        </div>
      </div>

      {currentUser.role === 'worker' && workerInfo && serviceInfo ? (
        <>
          <div className="profile-section" style={{ marginBottom: '30px' }}>
              <h3 style={{ marginBottom: '15px' }}>Маман туралы ақпарат</h3>
              <div className="card" style={{ padding: '20px', backgroundColor: 'var(--bg-main)', border: 'none' }}>
                  <p style={{ fontSize: '1.1rem', marginBottom: '10px' }}>
                    <strong>Көрсететін қызметіңіз:</strong> {serviceInfo.title}
                  </p>
                  <p style={{ fontSize: '1.1rem', margin: '0 0 10px 0' }}>
                    <strong>Рейтингіңіз:</strong> <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{workerInfo.rating.toFixed(1)} / 5.0 ⭐</span>
                  </p>
                  <p style={{ fontSize: '1.1rem', margin: 0 }}>
                    <strong>Статусыңыз:</strong> 
                    <span className="badge" style={{ marginLeft: '10px', backgroundColor: workerInfo.status === 'approved' ? 'var(--success)' : (workerInfo.status === 'rejected' ? 'var(--danger)' : 'orange') }}>
                      {workerInfo.status === 'approved' ? 'Қабылданды' : (workerInfo.status === 'rejected' ? 'Қабылданбады' : 'Күтілуде (Pending)')}
                    </span>
                  </p>
              </div>
          </div>

          <div className="profile-section">
            <h3 style={{ marginBottom: '15px' }}>📦 Маған түскен тапсырыстар</h3>
            {myWorkerOrders.length > 0 ? (
              <div className="grid">
                {myWorkerOrders.map(order => {
                  const client = allUsers.find(u => u.id === order.client_id) || { name: 'Белгісіз', phone: '-' };
                  const dt = new Date(order.date).toLocaleString('kk-KZ');
                  return (
                    <div key={order.id} className="card" style={{ padding: '15px', borderLeft: order.status === 'completed' ? '4px solid var(--success)' : '4px solid orange' }}>
                      <p style={{ margin: '0 0 5px 0' }}><strong>Клиент:</strong> {client.name} (📞 {client.phone})</p>
                      <p style={{ margin: '0 0 5px 0', fontSize: '0.9rem', color: 'gray' }}>📅 {dt}</p>
                      <p style={{ margin: '0 0 15px 0' }}>
                        Статус: <span className="badge" style={{ backgroundColor: order.status === 'completed' ? 'var(--success)' : 'orange' }}>{order.status === 'completed' ? 'Орындалды' : 'Күтілуде'}</span>
                      </p>
                      {order.status !== 'completed' && (
                        <button className="button success" style={{ width: '100%', fontSize: '0.9rem' }} onClick={() => handleCompleteOrder(order.id)}>
                          Орындалды деп белгілеу
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="page-text">Сізге әлі тапсырыс түскен жоқ.</p>
            )}
          </div>
        </>
      ) : currentUser.role === 'client' ? (
        <div className="profile-section">
            <h3 style={{ marginBottom: '15px' }}>🛍️ Менің тапсырыстарым</h3>
            {myClientOrders.length > 0 ? (
              <div className="grid">
                {myClientOrders.map(order => {
                  const srv = allServices.find(s => s.id === order.service_id) || { title: 'Белгісіз' };
                  const dt = new Date(order.date).toLocaleString('kk-KZ');
                  return (
                    <div key={order.id} className="card" style={{ padding: '15px', borderLeft: order.status === 'completed' ? '4px solid var(--success)' : '4px solid orange' }}>
                      <h4 style={{ margin: '0 0 10px 0' }}>{srv.title}</h4>
                      <p style={{ margin: '0 0 5px 0', fontSize: '0.9rem', color: 'gray' }}>📅 {dt}</p>
                      <p style={{ margin: '0 0 15px 0' }}>
                        Статус: <span className="badge" style={{ backgroundColor: order.status === 'completed' || order.status === 'rated' ? 'var(--success)' : 'orange' }}>
                          {order.status === 'rated' ? 'Орындалды (Бағаланды)' : (order.status === 'completed' ? 'Орындалды' : 'Күтілуде')}
                        </span>
                      </p>
                      
                      {order.status === 'completed' && (
                        <button className="button outline" style={{ width: '100%', fontSize: '0.9rem' }} onClick={() => navigate(`/rate/${order.id}`)}>
                          ⭐ Маманды бағалау
                        </button>
                      )}
                      {order.status === 'rated' && (
                        <button className="button outline" disabled style={{ width: '100%', fontSize: '0.9rem', opacity: 0.6, cursor: 'not-allowed' }}>
                          ✅ Сіз бағалап қойдыңыз
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div>
                <p className="page-text">Сіз әлі ешбір маманға тапсырыс бермедіңіз.</p>
                <button className="button" onClick={() => navigate('/services')} style={{ marginTop: '10px' }}>
                    Маман іздеу
                </button>
              </div>
            )}

            <hr style={{ margin: '30px 0', border: 'none', borderTop: '1px solid var(--border)' }} />
            <div className="card" style={{ padding: '20px', backgroundColor: 'var(--bg-main)' }}>
              <h4 style={{ margin: '0 0 10px 0' }}>Қосымша табыс тапқыңыз келе ме?</h4>
              <p style={{ margin: '0 0 15px 0', fontSize: '0.9rem' }}>Жүйеге маман ретінде тіркеліп, клиенттерден тапсырыс қабылдай аласыз.</p>
              <button className="button success" onClick={() => navigate('/register-worker')}>
                  Маман ретінде тіркелу
              </button>
            </div>
        </div>
      ) : (
        <p>Сіз Админсіз. Админ панельге өтіңіз.</p>
      )}
    </div>
  );
}

export default Profile;
