import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function ServiceRating() {
  const { orderId } = useParams(); // order id
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('serviceFinder_currentUser'));
  
  const [worker, setWorker] = useState(null);
  const [workerUser, setWorkerUser] = useState(null);
  const [order, setOrder] = useState(null);
  
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    const orders = JSON.parse(localStorage.getItem('serviceFinder_orders')) || [];
    const workers = JSON.parse(localStorage.getItem('serviceFinder_workers')) || [];
    const users = JSON.parse(localStorage.getItem('serviceFinder_users')) || [];
    
    const foundOrder = orders.find(o => o.id === Number(orderId));
    if (foundOrder) {
      setOrder(foundOrder);
      const foundWorker = workers.find(w => w.id === foundOrder.worker_id);
      if (foundWorker) {
        setWorker(foundWorker);
        setWorkerUser(users.find(u => u.id === foundWorker.user_id));
      }
    } else {
      alert('Тапсырыс табылмады!');
      navigate('/profile');
    }
  }, [orderId, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const workers = JSON.parse(localStorage.getItem('serviceFinder_workers')) || [];
    const orders = JSON.parse(localStorage.getItem('serviceFinder_orders')) || [];
    
    // 1. Update Worker Rating & Add Review
    const updatedWorkers = workers.map(w => {
      if (w.id === worker.id) {
        const newRating = w.rating === 0 ? Number(rating) : (w.rating + Number(rating)) / 2;
        const newReview = {
          clientName: currentUser ? currentUser.name : 'Белгісіз клиент',
          rating: Number(rating),
          comment: comment,
          date: new Date().toISOString()
        };
        const currentReviews = w.reviews || [];
        return { ...w, rating: newRating, reviews: [...currentReviews, newReview] };
      }
      return w;
    });
    localStorage.setItem('serviceFinder_workers', JSON.stringify(updatedWorkers));

    // 2. Update Order Status to 'rated'
    const updatedOrders = orders.map(o => o.id === Number(orderId) ? { ...o, status: 'rated' } : o);
    localStorage.setItem('serviceFinder_orders', JSON.stringify(updatedOrders));
    
    // Log action
    console.log(`Client rated worker #${worker.id} via order #${orderId}`);
    
    alert('Бағалауыңыз бен пікіріңіз үшін рақмет!');
    navigate('/profile');
  };

  if (!worker || !workerUser) return null;

  return (
    <div className="card" style={{ maxWidth: '500px', margin: '0 auto', padding: '30px' }}>
      <h2 className="page-title" style={{ textAlign: 'center' }}>Маманды бағалау</h2>
      
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '1.4rem', margin: '0 0 5px 0' }}>👤 {workerUser.name}</h3>
        <p style={{ color: 'var(--muted)', margin: 0 }}>Қазіргі рейтингі: {worker.rating.toFixed(1)}</p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Бағалау (1-5)</label>
          <input 
            type="range" 
            min="1" max="5" 
            value={rating} 
            onChange={e => setRating(e.target.value)}
            style={{ width: '100%' }}
          />
          <div style={{ textAlign: 'center', fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)', marginTop: '10px' }}>
            {rating} ⭐
          </div>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Пікір қалдыру (міндетті емес)</label>
          <textarea 
            className="input-field" 
            rows="4" 
            placeholder="Маманның жұмысы туралы ойыңыз..."
            value={comment}
            onChange={e => setComment(e.target.value)}
            style={{ resize: 'vertical' }}
          ></textarea>
        </div>

        <button type="submit" className="button" style={{ padding: '12px', fontSize: '1.1rem' }}>
          Бағалауды жіберу
        </button>
      </form>
    </div>
  );
}

export default ServiceRating;
