import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function AdminPanel() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('serviceFinder_currentUser'));
  
  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('stats'); // Default tab is now Stats
  const [searchQuery, setSearchQuery] = useState('');

  // User Add/Edit State
  const [newUserName, setNewUserName] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState('client');
  const [editingUserId, setEditingUserId] = useState(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserPhone, setEditUserPhone] = useState('');

  // Service Edit State
  const [newServiceTitle, setNewServiceTitle] = useState('');
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [editServiceTitle, setEditServiceTitle] = useState('');

  useEffect(() => {
    if (!currentUser || currentUser.role !== 'admin') {
      navigate('/');
      return;
    }
    loadData();
  }, [currentUser, navigate]);

  const loadData = () => {
    setUsers(JSON.parse(localStorage.getItem('serviceFinder_users')) || []);
    setServices(JSON.parse(localStorage.getItem('serviceFinder_services')) || []);
    setWorkers(JSON.parse(localStorage.getItem('serviceFinder_workers')) || []);
    setOrders(JSON.parse(localStorage.getItem('serviceFinder_orders')) || []);
  };

  const saveData = (key, data) => {
    localStorage.setItem(key, JSON.stringify(data));
    loadData();
  };

  // --- Users Actions ---
  const handleAddUser = (e) => {
    e.preventDefault();
    if(!newUserName || !newUserPhone || !newUserPassword) return;
    if(users.find(u => u.phone === newUserPhone)) {
      alert('Бұл телефон нөмірі тіркелген!');
      return;
    }
    const newUser = { id: Date.now(), name: newUserName, phone: newUserPhone, password: newUserPassword, role: newUserRole };
    saveData('serviceFinder_users', [...users, newUser]);
    setNewUserName(''); setNewUserPhone(''); setNewUserPassword(''); setNewUserRole('client');
  };

  const handleDeleteUser = (id) => {
    if (id === currentUser.id) {
      alert('Өзіңізді жоя алмайсыз!');
      return;
    }
    if(window.confirm('Пайдаланушыны жоюға сенімдісіз бе? Оның барлық тапсырыстары мен жұмысшы профилі жойылады.')) {
      const updatedUsers = users.filter(u => u.id !== id);
      saveData('serviceFinder_users', updatedUsers);
      // Cascading delete
      saveData('serviceFinder_workers', workers.filter(w => w.user_id !== id));
      saveData('serviceFinder_orders', orders.filter(o => o.client_id !== id && o.worker_id !== id));
    }
  };

  const handleRoleChange = (id, newRole) => {
    const updatedUsers = users.map(u => u.id === id ? { ...u, role: newRole } : u);
    saveData('serviceFinder_users', updatedUsers);
  };

  const startEditUser = (user) => {
    setEditingUserId(user.id);
    setEditUserName(user.name);
    setEditUserPhone(user.phone);
  };

  const handleSaveUser = (id) => {
    const updatedUsers = users.map(u => u.id === id ? { ...u, name: editUserName, phone: editUserPhone } : u);
    saveData('serviceFinder_users', updatedUsers);
    setEditingUserId(null);
  };

  // --- Services Actions ---
  const handleAddService = (e) => {
    e.preventDefault();
    if(!newServiceTitle.trim()) return;
    const newService = { id: Date.now(), title: newServiceTitle };
    saveData('serviceFinder_services', [...services, newService]);
    setNewServiceTitle('');
  };

  const handleEditService = (id, title) => {
    setEditingServiceId(id);
    setEditServiceTitle(title);
  };

  const handleSaveService = (id) => {
    const updatedServices = services.map(s => s.id === id ? { ...s, title: editServiceTitle } : s);
    saveData('serviceFinder_services', updatedServices);
    setEditingServiceId(null);
  };

  const handleDeleteService = (id) => {
    if(window.confirm('Қызметті жоюға сенімдісіз бе? Барлық байланысқан мамандар да жойылады.')) {
      const updatedServices = services.filter(s => s.id !== id);
      saveData('serviceFinder_services', updatedServices);
      saveData('serviceFinder_workers', workers.filter(w => w.service_id !== id));
    }
  };

  // --- Workers Actions ---
  const handleWorkerStatus = (id, status) => {
    const updatedWorkers = workers.map(w => w.id === id ? { ...w, status } : w);
    saveData('serviceFinder_workers', updatedWorkers);
  };

  // --- Orders Actions ---
  const handleDeleteOrder = (id) => {
    if(window.confirm('Бұл тапсырысты жүйеден өшіруге сенімдісіз бе?')) {
      const updatedOrders = orders.filter(o => o.id !== id);
      saveData('serviceFinder_orders', updatedOrders);
    }
  };

  if (!currentUser || currentUser.role !== 'admin') return null;

  const filteredUsers = users.filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase()) || u.phone.includes(searchQuery));

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '20px', animation: 'fade-in 0.3s ease' }}>
      
      <div className="card" style={{ padding: '20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>⚙️ Басқару Орталығы (Admin Dashboard)</h2>
        <span className="badge" style={{ backgroundColor: 'var(--danger)', fontSize: '1rem' }}>Admin: {currentUser.name}</span>
      </div>
      
      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '25px', flexWrap: 'wrap', backgroundColor: 'var(--card)', padding: '15px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
        <button className={`button ${activeTab === 'stats' ? '' : 'outline'}`} onClick={() => setActiveTab('stats')}>📊 Статистика</button>
        <button className={`button ${activeTab === 'users' ? '' : 'outline'}`} onClick={() => setActiveTab('users')}>👥 Пайдаланушылар</button>
        <button className={`button ${activeTab === 'services' ? '' : 'outline'}`} onClick={() => setActiveTab('services')}>🛠️ Қызметтер</button>
        <button className={`button ${activeTab === 'workers' ? '' : 'outline'}`} onClick={() => setActiveTab('workers')}>🧑‍🔧 Мамандар</button>
        <button className={`button ${activeTab === 'orders' ? '' : 'outline'}`} onClick={() => setActiveTab('orders')}>🧾 Тапсырыстар</button>
      </div>

      {activeTab === 'stats' && (
        <div className="grid">
          <div className="card" style={{ padding: '25px', textAlign: 'center', borderTop: '4px solid var(--primary)' }}>
            <h3>Пайдаланушылар</h3>
            <p style={{ fontSize: '3rem', margin: '10px 0', fontWeight: 'bold', color: 'var(--primary)' }}>{users.length}</p>
            <p style={{ color: 'var(--muted)', margin: 0 }}>Жүйеге тіркелгендер</p>
          </div>
          <div className="card" style={{ padding: '25px', textAlign: 'center', borderTop: '4px solid var(--success)' }}>
            <h3>Мамандар</h3>
            <p style={{ fontSize: '3rem', margin: '10px 0', fontWeight: 'bold', color: 'var(--success)' }}>{workers.length}</p>
            <p style={{ color: 'var(--muted)', margin: 0 }}>{workers.filter(w => w.status === 'approved').length} мақұлданған</p>
          </div>
          <div className="card" style={{ padding: '25px', textAlign: 'center', borderTop: '4px solid var(--accent)' }}>
            <h3>Қызметтер</h3>
            <p style={{ fontSize: '3rem', margin: '10px 0', fontWeight: 'bold', color: 'var(--accent)' }}>{services.length}</p>
            <p style={{ color: 'var(--muted)', margin: 0 }}>Платформа ұсынатын түрлер</p>
          </div>
          <div className="card" style={{ padding: '25px', textAlign: 'center', borderTop: '4px solid orange' }}>
            <h3>Тапсырыстар</h3>
            <p style={{ fontSize: '3rem', margin: '10px 0', fontWeight: 'bold', color: 'orange' }}>{orders.length}</p>
            <p style={{ color: 'var(--muted)', margin: 0 }}>{orders.filter(o => o.status === 'completed').length} орындалды</p>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="card admin-section" style={{ padding: '25px' }}>
          <h3 style={{ marginBottom: '15px' }}>Пайдаланушыларды басқару</h3>
          
          <form onSubmit={handleAddUser} style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap', backgroundColor: 'var(--bg-main)', padding: '15px', borderRadius: '8px' }}>
            <input type="text" className="input-field" placeholder="Аты-жөні" value={newUserName} onChange={e => setNewUserName(e.target.value)} required style={{ flex: 1, margin: 0 }} />
            <input type="tel" className="input-field" placeholder="Телефон" value={newUserPhone} onChange={e => setNewUserPhone(e.target.value)} required style={{ flex: 1, margin: 0 }} />
            <input type="password" className="input-field" placeholder="Құпия сөз" value={newUserPassword} onChange={e => setNewUserPassword(e.target.value)} required style={{ flex: 1, margin: 0 }} />
            <select className="input-field" value={newUserRole} onChange={e => setNewUserRole(e.target.value)} style={{ margin: 0 }}>
              <option value="client">Client</option>
              <option value="worker">Worker</option>
              <option value="admin">Admin</option>
            </select>
            <button type="submit" className="button success">Қосу (Add)</button>
          </form>

          <input 
            type="text" 
            className="input-field" 
            placeholder="🔍 Іздеу (аты, телефон)..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', padding: '10px', marginBottom: '15px' }}
          />

          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: 'var(--bg-main)' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--primary)' }}>
                <th style={{ padding: '12px' }}>ID</th>
                <th style={{ padding: '12px' }}>Name (Аты)</th>
                <th style={{ padding: '12px' }}>Phone (Телефон)</th>
                <th style={{ padding: '12px' }}>Role (Рөлі)</th>
                <th style={{ padding: '12px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => (
                <tr key={user.id} style={{ borderBottom: '1px solid var(--border)', backgroundColor: user.role === 'admin' ? '#ffebeb' : 'transparent' }}>
                  <td style={{ padding: '12px' }}>{user.id}</td>
                  <td style={{ padding: '12px' }}>
                    {editingUserId === user.id ? (
                      <input type="text" className="input-field" value={editUserName} onChange={e => setEditUserName(e.target.value)} style={{ margin: 0, padding: '4px' }} />
                    ) : (
                      <strong>{user.name}</strong>
                    )}
                  </td>
                  <td style={{ padding: '12px' }}>
                    {editingUserId === user.id ? (
                      <input type="text" className="input-field" value={editUserPhone} onChange={e => setEditUserPhone(e.target.value)} style={{ margin: 0, padding: '4px' }} />
                    ) : (
                      user.phone
                    )}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <select value={user.role} onChange={(e) => handleRoleChange(user.id, e.target.value)} style={{ padding: '6px', borderRadius: '4px' }}>
                      <option value="client">Client</option>
                      <option value="worker">Worker</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td style={{ padding: '12px', display: 'flex', gap: '8px' }}>
                    {editingUserId === user.id ? (
                      <button className="button success" style={{ padding: '6px 10px', fontSize: '0.85rem' }} onClick={() => handleSaveUser(user.id)}>Save</button>
                    ) : (
                      <button className="button outline" style={{ padding: '6px 10px', fontSize: '0.85rem' }} onClick={() => startEditUser(user)}>Edit</button>
                    )}
                    <button className="button danger" style={{ padding: '6px 10px', fontSize: '0.85rem' }} onClick={() => handleDeleteUser(user.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'services' && (
        <div className="card admin-section" style={{ padding: '25px' }}>
          <h3 style={{ marginBottom: '15px' }}>Қызметтерді басқару</h3>
          <form onSubmit={handleAddService} style={{ display: 'flex', gap: '10px', marginBottom: '20px', alignItems: 'center', backgroundColor: 'var(--bg-main)', padding: '15px', borderRadius: '8px' }}>
            <span style={{ fontWeight: 'bold' }}>Жаңа қызмет:</span>
            <input 
              type="text" 
              className="input-field" 
              placeholder="Мысалы: Шаштараз" 
              value={newServiceTitle}
              onChange={(e) => setNewServiceTitle(e.target.value)}
              required
              style={{ flex: 1, margin: 0 }}
            />
            <button type="submit" className="button success">Add (Қосу)</button>
          </form>
          
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: 'var(--bg-main)' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--primary)' }}>
                <th style={{ padding: '12px' }}>ID</th>
                <th style={{ padding: '12px' }}>Title (Атауы)</th>
                <th style={{ padding: '12px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {services.map(service => (
                <tr key={service.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px' }}>{service.id}</td>
                  <td style={{ padding: '12px', fontWeight: 'bold', width: '50%' }}>
                    {editingServiceId === service.id ? (
                      <input 
                        type="text" 
                        value={editServiceTitle} 
                        onChange={(e) => setEditServiceTitle(e.target.value)} 
                        className="input-field"
                        style={{ margin: 0, padding: '6px' }}
                      />
                    ) : (
                      service.title
                    )}
                  </td>
                  <td style={{ padding: '12px', display: 'flex', gap: '10px' }}>
                    {editingServiceId === service.id ? (
                      <button className="button success" style={{ padding: '6px 12px', fontSize: '0.9rem' }} onClick={() => handleSaveService(service.id)}>Save</button>
                    ) : (
                      <button className="button outline" style={{ padding: '6px 12px', fontSize: '0.9rem' }} onClick={() => handleEditService(service.id, service.title)}>Edit</button>
                    )}
                    <button className="button danger" style={{ padding: '6px 12px', fontSize: '0.9rem' }} onClick={() => handleDeleteService(service.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'workers' && (
        <div className="card admin-section" style={{ padding: '25px' }}>
          <h3 style={{ marginBottom: '15px' }}>Мамандарды тексеру (Approve / Reject)</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: 'var(--bg-main)' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--primary)' }}>
                <th style={{ padding: '12px' }}>ID</th>
                <th style={{ padding: '12px' }}>User (Маман)</th>
                <th style={{ padding: '12px' }}>Service (Қызметі)</th>
                <th style={{ padding: '12px' }}>Status (Статус)</th>
                <th style={{ padding: '12px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {workers.map(worker => {
                const wUser = users.find(u => u.id === worker.user_id) || { name: 'Өшірілген' };
                const wService = services.find(s => s.id === worker.service_id) || { title: 'Өшірілген' };
                return (
                  <tr key={worker.id} style={{ borderBottom: '1px solid var(--border)', opacity: wUser.name === 'Өшірілген' ? 0.5 : 1 }}>
                    <td style={{ padding: '12px' }}>{worker.id}</td>
                    <td style={{ padding: '12px', fontWeight: 'bold' }}>{wUser.name}</td>
                    <td style={{ padding: '12px' }}>{wService.title}</td>
                    <td style={{ padding: '12px' }}>
                      <span className="badge" style={{ backgroundColor: worker.status === 'approved' ? 'var(--success)' : (worker.status === 'rejected' ? 'var(--danger)' : 'orange') }}>
                        {worker.status || 'pending'}
                      </span>
                    </td>
                    <td style={{ padding: '12px', display: 'flex', gap: '8px' }}>
                      <button className="button success" style={{ padding: '6px 10px', fontSize: '0.85rem' }} onClick={() => handleWorkerStatus(worker.id, 'approved')}>Approve</button>
                      <button className="button danger" style={{ padding: '6px 10px', fontSize: '0.85rem' }} onClick={() => handleWorkerStatus(worker.id, 'rejected')}>Reject</button>
                    </td>
                  </tr>
                );
              })}
              {workers.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ padding: '20px', textAlign: 'center' }}>Мамандар жоқ</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="card admin-section" style={{ padding: '25px' }}>
          <h3 style={{ marginBottom: '15px' }}>Жүйедегі барлық тапсырыстар</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: 'var(--bg-main)' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--primary)' }}>
                <th style={{ padding: '12px' }}>Order ID</th>
                <th style={{ padding: '12px' }}>Client (Тапсырыс беруші)</th>
                <th style={{ padding: '12px' }}>Worker (Маман)</th>
                <th style={{ padding: '12px' }}>Service</th>
                <th style={{ padding: '12px' }}>Status</th>
                <th style={{ padding: '12px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => {
                const client = users.find(u => u.id === order.client_id) || { name: 'Өшірілген' };
                const workerRecord = workers.find(w => w.id === order.worker_id);
                const workerUser = workerRecord ? (users.find(u => u.id === workerRecord.user_id) || { name: 'Өшірілген' }) : { name: 'Өшірілген' };
                const service = services.find(s => s.id === order.service_id) || { title: 'Өшірілген' };
                
                return (
                  <tr key={order.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px' }}>{order.id}</td>
                    <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--accent)' }}>{client.name}</td>
                    <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--primary)' }}>{workerUser.name}</td>
                    <td style={{ padding: '12px' }}>{service.title}</td>
                    <td style={{ padding: '12px' }}>
                      <span className="badge" style={{ backgroundColor: order.status === 'completed' ? 'var(--success)' : 'orange' }}>
                        {order.status === 'completed' ? 'Орындалды' : 'Күтілуде'}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <button className="button danger" style={{ padding: '6px 10px', fontSize: '0.85rem' }} onClick={() => handleDeleteOrder(order.id)}>Жою</button>
                    </td>
                  </tr>
                );
              })}
              {orders.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ padding: '20px', textAlign: 'center' }}>Тапсырыстар жоқ</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminPanel;
