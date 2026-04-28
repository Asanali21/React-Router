import React from 'react';
import Card from '../components/Card';

function About() {
  return (
    <section>
      <h2 className="page-title">Біз туралы</h2>
      <div style={{ maxWidth: '800px', margin: '0 auto', marginTop: '20px' }}>
        <Card title="Практикалық жұмыс №2">
          <p style={{ marginTop: '10px', lineHeight: '1.6' }}>
            Бұл жоба React қосымшасында көпбеттік құрылым ұйымдастыру, маршруттау (react-router-dom) механизмін қолдану және компоненттерді тиімді пайдалану мақсатында жасалған.
          </p>
          <ul style={{ marginTop: '15px', marginLeft: '20px', lineHeight: '1.6' }}>
            <li>Көпбеттік React қосымшасы құрылды</li>
            <li>Маршруттар ұйымдастырылды (Home, About, Contact, 404)</li>
            <li>Компоненттер қайта қолданылды (Card, Button)</li>
            <li>Практикалық жұмыс №1-дегі тапсырмалар (Vanilla JS) React-ке көшірілді</li>
          </ul>
        </Card>
      </div>
    </section>
  );
}

export default About;
