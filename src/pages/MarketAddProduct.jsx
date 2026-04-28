import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function MarketAddProduct() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('market_currentUser'));

  useEffect(() => {
    if (!currentUser) {
      alert('Тауар қосу үшін жүйеге кіріңіз!');
      navigate('/');
    }
  }, [currentUser, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const products = JSON.parse(localStorage.getItem('market_products')) || [];
    const newProduct = {
      id: Date.now(),
      title,
      description,
      price: Number(price),
      user_id: currentUser.id
    };
    products.push(newProduct);
    localStorage.setItem('market_products', JSON.stringify(products));
    alert('Тауар сәтті қосылды!');
    navigate('/marketplace');
  };

  if (!currentUser) return null;

  return (
    <div className="card" style={{ maxWidth: '500px', margin: '0 auto', padding: '30px' }}>
      <h2 className="page-title" style={{ textAlign: 'center', marginBottom: '20px' }}>Жаңа тауар қосу</h2>
      <p className="page-text" style={{ textAlign: 'center' }}>Платформаға сататын затыңызды орналастырыңыз</p>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Атауы</label>
          <input 
            type="text" 
            className="input-field" 
            placeholder="Мысалы: Sony PlayStation 5"
            value={title} 
            onChange={e => setTitle(e.target.value)} 
            required 
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Сипаттамасы</label>
          <textarea 
            className="input-field" 
            rows="5"
            placeholder="Тауардың жағдайын, артықшылықтарын сипаттаңыз"
            value={description} 
            onChange={e => setDescription(e.target.value)} 
            required 
            style={{ resize: 'vertical' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Бағасы (₸)</label>
          <input 
            type="number" 
            className="input-field" 
            placeholder="Мысалы: 250000"
            value={price} 
            onChange={e => setPrice(e.target.value)} 
            required 
            min="0"
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Сурет қосу</label>
          <input 
            type="file" 
            className="input-field" 
            accept="image/*"
            style={{ padding: '10px' }}
          />
        </div>
        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button type="button" className="button outline" style={{ flex: 1 }} onClick={() => navigate('/marketplace')}>
            Болдырмау
          </button>
          <button type="submit" className="button" style={{ flex: 2 }}>
            Тауарды жариялау
          </button>
        </div>
      </form>
    </div>
  );
}

export default MarketAddProduct;
