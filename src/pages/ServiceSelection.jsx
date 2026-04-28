import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function ServiceSelection() {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedService, setSelectedService] = useState('');

  useEffect(() => {
    // Initial Seed Data if empty
    const initServices = JSON.parse(localStorage.getItem('serviceFinder_services')) || [
      { id: 1, title: 'Сантехник' },
      { id: 2, title: 'Электрик' },
      { id: 3, title: 'Тазалық қызметі (Клининг)' },
      { id: 4, title: 'Компьютер жөндеу' }
    ];
    localStorage.setItem('serviceFinder_services', JSON.stringify(initServices));
    setServices(initServices);

    setUsers(JSON.parse(localStorage.getItem('serviceFinder_users')) || []);
    setWorkers(JSON.parse(localStorage.getItem('serviceFinder_workers')) || []);
  }, []);

  const handleHire = (worker) => {
    const currentUser = JSON.parse(localStorage.getItem('serviceFinder_currentUser'));
    if (!currentUser || currentUser.role !== 'client') {
      alert('Тек клиенттер ғана тапсырыс бере алады!');
      return;
    }
    
    if(window.confirm(`${worker.userName} маманына тапсырыс бергіңіз келе ме?`)) {
      const orders = JSON.parse(localStorage.getItem('serviceFinder_orders')) || [];
      const newOrder = {
        id: Date.now(),
        client_id: currentUser.id,
        worker_id: worker.id,
        service_id: worker.service_id,
        date: new Date().toISOString(),
        status: 'pending'
      };
      localStorage.setItem('serviceFinder_orders', JSON.stringify([...orders, newOrder]));
      
      console.log(`Client #${currentUser.id} hired worker #${worker.id}`);
      alert('Тапсырыс сәтті жіберілді! Жеке кабинетіңізден көре аласыз.');
      navigate('/profile');
    }
  };

  const filteredWorkers = workers.filter(w => w.service_id === Number(selectedService) && w.status === 'approved');

  return (
    <div className="card" style={{ maxWidth: '800px', margin: '0 auto', padding: '30px' }}>
      <h2 className="page-title" style={{ textAlign: 'center' }}>Қызмет таңдау</h2>
      <p className="page-text" style={{ textAlign: 'center', marginBottom: '30px' }}>Өзіңізге қажетті қызмет түрін таңдап, ең жақсы мамандарды табыңыз.</p>

      <div style={{ marginBottom: '30px' }}>
        <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>Қызметті таңдаңыз:</label>
        <select 
            className="input-field" 
            value={selectedService} 
            onChange={(e) => setSelectedService(e.target.value)}
            style={{ padding: '12px', fontSize: '1.1rem' }}
        >
          <option value="">-- Қызметті таңдаңыз --</option>
          {services.map(s => (
            <option key={s.id} value={s.id}>{s.title}</option>
          ))}
        </select>
      </div>

      {selectedService && (
        <div>
          <h3 style={{ marginBottom: '15px' }}>Осы қызметті көрсететін мамандар:</h3>
          {filteredWorkers.length > 0 ? (
            <div className="grid">
              {filteredWorkers.map(worker => {
                const user = users.find(u => u.id === worker.user_id) || { name: 'Белгісіз' };
                // attach username for the handleHire function
                const workerWithUser = { ...worker, userName: user.name };
                return (
                  <div key={worker.id} className="card" style={{ padding: '15px' }}>
                    <h4 style={{ margin: '0 0 10px 0', fontSize: '1.2rem' }}>👤 {user.name}</h4>
                    <p style={{ margin: '0 0 15px 0', color: 'var(--muted)' }}>
                        ⭐ Рейтинг: <strong style={{ color: 'var(--primary)' }}>{worker.rating.toFixed(1)} / 5.0</strong> 
                        <span style={{ fontSize: '0.85rem', marginLeft: '10px' }}>(Пікірлер: {worker.reviews?.length || 0})</span>
                    </p>
                    <button className="button success" style={{ width: '100%', fontSize: '0.9rem' }} onClick={() => handleHire(workerWithUser)}>
                        Заказ беру (Hire)
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="page-text">Бұл қызмет бойынша әлі мамандар тіркелмеген немесе мақұлданбаған.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default ServiceSelection;
