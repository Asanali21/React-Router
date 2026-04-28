import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function MarketOrder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  
  // Form state
  const [buyerName, setBuyerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  
  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem('market_currentUser'));
    if (!currentUser) {
      alert('Тапсырыс беру үшін жүйеге кіріңіз!');
      navigate('/');
      return;
    }
    setBuyerName(currentUser.name || '');
    setPhone(currentUser.phone || '');

    const products = JSON.parse(localStorage.getItem('market_products')) || [];
    const foundProduct = products.find(p => p.id === parseInt(id));
    if (foundProduct) {
      setProduct(foundProduct);
    } else {
      alert('Тауар табылмады');
      navigate('/marketplace');
    }
  }, [id, navigate]);

  const handleOrder = (e) => {
    e.preventDefault();
    const currentUser = JSON.parse(localStorage.getItem('market_currentUser'));
    const orders = JSON.parse(localStorage.getItem('market_orders')) || [];
    
    const newOrder = {
      id: Date.now(),
      product_id: product.id,
      buyer_id: currentUser.id,
      buyerName,
      phone,
      address,
      date: new Date().toISOString()
    };
    
    orders.push(newOrder);
    localStorage.setItem('market_orders', JSON.stringify(orders));
    
    alert('Тапсырыс сәтті рәсімделді! Сатушы сізбен байланысады.');
    navigate('/marketplace');
  };

  if (!product) return <div>Жүктелуде...</div>;

  return (
    <div className="card" style={{ maxWidth: '600px', margin: '0 auto', padding: '30px' }}>
      <h2 className="page-title" style={{ textAlign: 'center', marginBottom: '20px' }}>Тапсырыс беру</h2>
      
      <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '20px', borderRadius: 'var(--radius)', marginBottom: '25px' }}>
        <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>Тауар туралы ақпарат</h3>
        <p><strong>Атауы:</strong> {product.title}</p>
        <p><strong>Бағасы:</strong> {product.price.toLocaleString('kk-KZ')} ₸</p>
      </div>

      <form onSubmit={handleOrder} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Алушының аты-жөні</label>
          <input 
            type="text" 
            className="input-field" 
            value={buyerName} 
            onChange={e => setBuyerName(e.target.value)} 
            required 
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Байланыс нөмірі</label>
          <input 
            type="tel" 
            className="input-field" 
            value={phone} 
            onChange={e => setPhone(e.target.value)} 
            required 
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Жеткізу мекенжайы (міндетті емес)</label>
          <input 
            type="text" 
            className="input-field" 
            placeholder="Қала, көше, үй..."
            value={address} 
            onChange={e => setAddress(e.target.value)} 
          />
        </div>
        <button type="submit" className="button success" style={{ marginTop: '10px', fontSize: '1.1rem', padding: '12px' }}>
          Тапсырысты растау
        </button>
      </form>
    </div>
  );
}

export default MarketOrder;
