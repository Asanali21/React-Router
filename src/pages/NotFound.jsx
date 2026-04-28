import React from 'react';
import { Link } from 'react-router-dom';
import Card from '../components/Card';

function NotFound() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '50px' }}>
      <Card title="404 Not Found">
        <p style={{ margin: '20px 0' }}>Кешіріңіз, сіз іздеген бет табылмады. Белгісіз маршрут енгізілді.</p>
        <Link to="/" className="button">Басты бетке қайту</Link>
      </Card>
    </div>
  );
}

export default NotFound;
