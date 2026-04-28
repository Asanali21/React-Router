import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function WorkerRegistration() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('serviceFinder_currentUser'));
  
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState('');

  useEffect(() => {
    if (!currentUser) {
      alert('Алдымен жүйеге кіріңіз!');
      navigate('/');
      return;
    }
    const initServices = JSON.parse(localStorage.getItem('serviceFinder_services')) || [];
    setServices(initServices);
  }, [currentUser, navigate]);

  const handleRegister = (e) => {
    e.preventDefault();
    if (!selectedService) {
      alert('Қызмет түрін таңдаңыз!');
      return;
    }

    const workers = JSON.parse(localStorage.getItem('serviceFinder_workers')) || [];
    
    // Check if already registered
    if (workers.find(w => w.user_id === currentUser.id)) {
      alert('Сіз қазірдің өзінде маман ретінде тіркелгенсіз!');
      navigate('/services');
      return;
    }

    const newWorker = {
      id: Date.now(),
      user_id: currentUser.id,
      service_id: Number(selectedService),
      rating: 0,
      status: 'pending' // Admin needs to approve
    };

    workers.push(newWorker);
    localStorage.setItem('serviceFinder_workers', JSON.stringify(workers));
    
    // Update user role to worker
    const users = JSON.parse(localStorage.getItem('serviceFinder_users')) || [];
    const updatedUsers = users.map(u => u.id === currentUser.id ? { ...u, role: 'worker' } : u);
    localStorage.setItem('serviceFinder_users', JSON.stringify(updatedUsers));
    
    const updatedUser = { ...currentUser, role: 'worker' };
    localStorage.setItem('serviceFinder_currentUser', JSON.stringify(updatedUser));

    alert('Сіз маман ретінде сәтті тіркелдіңіз!');
    // Trigger reload to update UI state
    window.location.href = '/services';
  };

  if (!currentUser) return null;

  return (
    <div className="card" style={{ maxWidth: '500px', margin: '0 auto', padding: '30px' }}>
      <h2 className="page-title" style={{ textAlign: 'center' }}>Маман ретінде тіркелу</h2>
      <p className="page-text" style={{ textAlign: 'center' }}>Өзіңіздің көрсететін қызметіңізді таңдаңыз</p>
      
      <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '20px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Аты-жөніңіз</label>
          <input type="text" className="input-field" value={currentUser.name} disabled />
        </div>
        
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Қызмет түрін таңдаңыз</label>
          <select 
            className="input-field" 
            value={selectedService} 
            onChange={e => setSelectedService(e.target.value)}
            required
          >
            <option value="">-- Тізімнен таңдаңыз --</option>
            {services.map(s => (
              <option key={s.id} value={s.id}>{s.title}</option>
            ))}
          </select>
        </div>

        <button type="submit" className="button success" style={{ padding: '12px', fontSize: '1.1rem', marginTop: '10px' }}>
          Тіркелуді растау
        </button>
      </form>
    </div>
  );
}

export default WorkerRegistration;
