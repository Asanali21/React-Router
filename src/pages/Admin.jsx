import { useState } from 'react';
import { useAuth, roles } from '../context/AuthContext';
import Card from '../components/Card';
import Button from '../components/Button';

function Admin() {
  const { user } = useAuth();
  const [users, setUsers] = useState([
    { id: 1, email: 'admin@example.com', role: roles.ADMIN },
    { id: 2, email: 'worker@example.com', role: roles.WORKER },
    { id: 3, email: 'client@example.com', role: roles.CLIENT }
  ]);
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState(roles.CLIENT);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [editingUser, setEditingUser] = useState(null);
  const [editEmail, setEditEmail] = useState('');

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const addUser = () => {
    if (!newEmail.trim()) return;
    const newUser = {
      id: Date.now(),
      email: newEmail,
      role: newRole
    };
    setUsers([...users, newUser]);
    setNewEmail('');
    setNewRole(roles.CLIENT);
  };

  const deleteUser = (id) => {
    setUsers(users.filter(u => u.id !== id));
  };

  const changeRole = (id, role) => {
    setUsers(users.map(u => u.id === id ? { ...u, role } : u));
  };

  const startEdit = (user) => {
    setEditingUser(user);
    setEditEmail(user.email);
  };

  const saveEdit = () => {
    if (!editEmail.trim() || !editingUser) return;
    setUsers(users.map(u => u.id === editingUser.id ? { ...u, email: editEmail } : u));
    setEditingUser(null);
    setEditEmail('');
  };

  const cancelEdit = () => {
    setEditingUser(null);
    setEditEmail('');
  };

  return (
    <section>
      <h2 className="page-title">Әкімші панелі</h2>
      <p className="page-text">Қош келдіңіз, {user?.email} ({user?.role})</p>

      <Card title="Қолданушыларды басқару" text="Жүйедегі барлық қолданушылар">
        <div style={{ marginBottom: '12px' }}>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
            <input
              type="text"
              placeholder="Іздеу (email)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                flex: 1,
                padding: '8px',
                borderRadius: '6px',
                border: '1px solid var(--border)'
              }}
            />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              style={{
                padding: '8px',
                borderRadius: '6px',
                border: '1px solid var(--border)',
                minWidth: '120px'
              }}
            >
              <option value="all">Барлық рөлдер</option>
              <option value={roles.ADMIN}>Admin</option>
              <option value={roles.WORKER}>Worker</option>
              <option value={roles.CLIENT}>Client</option>
            </select>
          </div>
          <div style={{ fontSize: '0.9rem', color: 'var(--muted)', marginBottom: '10px' }}>
            Табылды: {filteredUsers.length} / {users.length} қолданушы
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '16px' }}>
          <thead>
            <tr style={{ background: 'var(--bg-soft)' }}>
              <th style={{ padding: '8px', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>Email</th>
              <th style={{ padding: '8px', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>Рөл</th>
              <th style={{ padding: '8px', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>Әрекет</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map(u => (
              <tr key={u.id}>
                <td style={{ padding: '8px', borderBottom: '1px solid var(--border)' }}>
                  {editingUser?.id === u.id ? (
                    <input
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '4px',
                        borderRadius: '4px',
                        border: '1px solid var(--border)'
                      }}
                    />
                  ) : (
                    u.email
                  )}
                </td>
                <td style={{ padding: '8px', borderBottom: '1px solid var(--border)' }}>
                  <select
                    value={u.role}
                    onChange={(e) => changeRole(u.id, e.target.value)}
                    style={{
                      padding: '4px',
                      borderRadius: '4px',
                      border: '1px solid var(--border)'
                    }}
                  >
                    <option value={roles.CLIENT}>Client</option>
                    <option value={roles.WORKER}>Worker</option>
                    <option value={roles.ADMIN}>Admin</option>
                  </select>
                </td>
                <td style={{ padding: '8px', borderBottom: '1px solid var(--border)' }}>
                  {editingUser?.id === u.id ? (
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <Button onClick={saveEdit} style={{ padding: '4px 8px', fontSize: '0.8rem' }}>
                        Сақтау
                      </Button>
                      <Button onClick={cancelEdit} style={{ padding: '4px 8px', fontSize: '0.8rem', background: 'var(--muted)' }}>
                        Бас тарту
                      </Button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <Button onClick={() => startEdit(u)} style={{ padding: '4px 8px', fontSize: '0.8rem' }}>
                        Өңдеу
                      </Button>
                      <Button onClick={() => deleteUser(u.id)} style={{ padding: '4px 8px', fontSize: '0.8rem', background: 'var(--danger-color)' }}>
                        Жою
                      </Button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <Card title="Жаңа қолданушы қосу" text="Email және рөл таңдаңыз">
          <div style={{ marginTop: '12px' }}>
            <input
              type="email"
              placeholder="Email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              style={{
                width: '100%',
                padding: '8px',
                marginBottom: '8px',
                borderRadius: '6px',
                border: '1px solid var(--border)'
              }}
            />
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              style={{
                width: '100%',
                padding: '8px',
                marginBottom: '10px',
                borderRadius: '6px',
                border: '1px solid var(--border)'
              }}
            >
              <option value={roles.CLIENT}>Client</option>
              <option value={roles.WORKER}>Worker</option>
              <option value={roles.ADMIN}>Admin</option>
            </select>
            <Button onClick={addUser}>Қосу</Button>
          </div>
        </Card>
      </Card>

      <Card title="Жүйе статистикасы" text="Қолданушылар саны бойынша">
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          <li>Барлық қолданушылар: {users.length}</li>
          <li>Admin: {users.filter(u => u.role === roles.ADMIN).length}</li>
          <li>Worker: {users.filter(u => u.role === roles.WORKER).length}</li>
          <li>Client: {users.filter(u => u.role === roles.CLIENT).length}</li>
        </ul>
      </Card>
    </section>
  );
}

export default Admin;
