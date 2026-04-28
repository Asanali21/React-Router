import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function MarketProducts() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const navigate = useNavigate();
  
  // To keep component simpler, reading from localStorage directly inside render (ok for this scope)
  const currentUser = JSON.parse(localStorage.getItem('market_currentUser'));

  useEffect(() => {
    const loadedProducts = JSON.parse(localStorage.getItem('market_products')) || [
      { id: 1, title: 'iPhone 13 Pro', description: 'Жақсы жағдайда, 256GB, көк түсті.', price: 350000, user_id: 999 },
      { id: 2, title: 'MacBook Air M1', description: 'Жаңа, қорабы ашылмаған. 8/256GB.', price: 420000, user_id: 998 },
      { id: 3, title: 'Apple Watch Series 7', description: 'Қолданылған, 45mm. Барлық документтері бар.', price: 120000, user_id: 999 }
    ];
    setProducts(loadedProducts);
    if (!localStorage.getItem('market_products')) {
      localStorage.setItem('market_products', JSON.stringify(loadedProducts));
    }
  }, []);

  const handleBuy = (productId) => {
    navigate(`/marketplace/order/${productId}`);
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase());
    const matchesMin = minPrice === '' || p.price >= Number(minPrice);
    const matchesMax = maxPrice === '' || p.price <= Number(maxPrice);
    return matchesSearch && matchesMin && matchesMax;
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
        <h2 className="page-title" style={{ margin: 0 }}>Тауарлар каталогы</h2>
        <Link to="/marketplace/add" className="button outline" style={{ textDecoration: 'none' }}>+ Тауар қосу</Link>
      </div>

      <div style={{ marginBottom: '25px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <input 
          type="text" 
          className="input-field" 
          placeholder="🔍 Тауардың атауы бойынша іздеу..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ fontSize: '1.1rem', padding: '12px', flex: '1 1 300px' }}
        />
        <input 
          type="number" 
          className="input-field" 
          placeholder="Мин. баға (₸)" 
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          style={{ padding: '12px', flex: '1 1 150px' }}
        />
        <input 
          type="number" 
          className="input-field" 
          placeholder="Макс. баға (₸)" 
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          style={{ padding: '12px', flex: '1 1 150px' }}
        />
      </div>

      <div className="grid">
        {filteredProducts.length > 0 ? filteredProducts.map(product => (
          <div key={product.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '8px', color: 'var(--primary-dark)' }}>{product.title}</h3>
            <p style={{ fontSize: '0.95rem', flex: 1 }}>{product.description}</p>
            <div style={{ marginTop: '15px', borderTop: '1px solid var(--border)', paddingTop: '15px' }}>
              <p style={{ fontWeight: '800', color: 'var(--text)', fontSize: '1.3rem', margin: '0 0 15px 0' }}>{product.price.toLocaleString('kk-KZ')} ₸</p>
              <button className="button success" style={{ width: '100%', fontSize: '1rem', padding: '12px' }} onClick={() => handleBuy(product.id)}>
                🛒 Сатып алу
              </button>
            </div>
          </div>
        )) : (
          <p className="page-text" style={{ gridColumn: '1 / -1', textAlign: 'center', fontSize: '1.1rem' }}>
            Өкінішке орай, тауарлар табылмады.
          </p>
        )}
      </div>
    </div>
  );
}

export default MarketProducts;
