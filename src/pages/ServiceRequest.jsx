import { useState } from 'react';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import Button from '../components/Button';

function ServiceRequest() {
  const { createServiceRequest } = useNotification();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedService, setSelectedService] = useState('');
  const [selectedWorker, setSelectedWorker] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentUserId = user?.id || 1;

  // Қызметтер тізімі
  const services = [
    { id: 'plumbing', name: 'Сантехникалық қызмет', description: 'Құбырлар, крандар, тасқындау' },
    { id: 'electrical', name: 'Электрлік қызмет', description: 'Сымдар, розеткалар, жарық' },
    { id: 'cleaning', name: 'Тазалық қызмет', description: 'Үй тазалау, терезе жуу' },
    { id: 'repair', name: 'Жөндеу жұмыстары', description: 'Жиһаз, құрылыс жөндеу' },
    { id: 'gardening', name: 'Бақша қызметі', description: 'Шөп кесу, ағаш кесу' }
  ];

  // Мамандар тізімі (кейіннен кеңейту керек)
  const workers = [
    { id: 2, name: 'Маман 1', role: 'Worker', specialties: ['plumbing', 'electrical'] },
    { id: 3, name: 'Маман 2', role: 'Worker', specialties: ['cleaning', 'gardening'] },
    { id: 4, name: 'Маман 3', role: 'Worker', specialties: ['repair', 'plumbing'] }
  ];

  const filteredWorkers = selectedService 
    ? workers.filter(worker => worker.specialties.includes(selectedService))
    : workers;

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedService || !selectedWorker || !description.trim()) {
      alert('Барлық өрістерді толтырыңыз');
      return;
    }

    if (user?.role !== 'Client') {
      alert('Тек клиенттер ғана өтінім жібере алады');
      return;
    }

    setIsSubmitting(true);

    try {
      const serviceName = services.find(s => s.id === selectedService)?.name || selectedService;
      const workerName = workers.find(w => w.id === parseInt(selectedWorker))?.name || 'Маман';
      const workerData = workers.find(w => w.id === parseInt(selectedWorker));
      
      await createServiceRequest(currentUserId, parseInt(selectedWorker), serviceName, description);
      
      // Форманы тазалау
      setSelectedService('');
      setSelectedWorker('');
      setDescription('');
      
      // Сәтті хабарлама
      alert(`Өтінім ${workerName} маманына сәтті жіберілді! Автоматты түрде чатқа өтілуде...`);
      
      // Чатқа автоматты өту (URL параметрлерімен)
      setTimeout(() => {
        navigate('/chat', { 
          state: { 
            selectedWorker: workerData,
            serviceRequest: {
              service: serviceName,
              description: description
            }
          } 
        });
      }, 1000);
      
    } catch (error) {
      alert('Өтінім жіберу кезінде қате орын алды: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section>
      <h2 className="page-title">Қызмет өтінімі</h2>
      <p className="page-text">
        Қажетті қызметті таңдап, маманға өтінім жіберіңіз
      </p>

      {user?.role !== 'Client' ? (
        <Card title="Рұқсат жоқ" text="Бұл функция тек клиенттерге қолжетімді">
          <p style={{ color: 'var(--muted)' }}>
            Егер сіз клиент болып тіркелгіңіз келсе, әкімшіге хабарласыңыз.
          </p>
        </Card>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="grid">
            {/* Қызмет таңдау */}
            <Card title="Қызмет таңдау" text="Қажетті қызмет түрін таңдаңыз">
              <div style={{ marginTop: '12px' }}>
                <select
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px',
                    borderRadius: '6px',
                    border: '1px solid var(--border)',
                    marginBottom: '8px'
                  }}
                  required
                >
                  <option value="">Қызмет таңдаңыз...</option>
                  {services.map(service => (
                    <option key={service.id} value={service.id}>
                      {service.name}
                    </option>
                  ))}
                </select>
                
                {selectedService && (
                  <div style={{ 
                    padding: '8px', 
                    background: 'var(--bg-soft)', 
                    borderRadius: '4px',
                    fontSize: '0.9rem',
                    color: 'var(--muted)'
                  }}>
                    {services.find(s => s.id === selectedService)?.description}
                  </div>
                )}
              </div>
            </Card>

            {/* Маман таңдау */}
            <Card title="Маман таңдау" text="Қызметті орындайтын маманды таңдаңыз">
              <div style={{ marginTop: '12px' }}>
                <select
                  value={selectedWorker}
                  onChange={(e) => setSelectedWorker(e.target.value)}
                  disabled={!selectedService}
                  style={{
                    width: '100%',
                    padding: '8px',
                    borderRadius: '6px',
                    border: '1px solid var(--border)',
                    marginBottom: '8px'
                  }}
                  required
                >
                  <option value="">Маманды таңдаңыз...</option>
                  {filteredWorkers.map(worker => (
                    <option key={worker.id} value={worker.id}>
                      {worker.name}
                    </option>
                  ))}
                </select>
                
                {selectedWorker && (
                  <div style={{ 
                    padding: '8px', 
                    background: 'var(--bg-soft)', 
                    borderRadius: '4px',
                    fontSize: '0.9rem',
                    color: 'var(--muted)'
                  }}>
                    Маман мамандандыруы: {workers.find(w => w.id === parseInt(selectedWorker))?.specialties.join(', ')}
                  </div>
                )}
              </div>
            </Card>

            {/* Өтінім сипаттамасы */}
            <Card title="Өтінім сипаттамасы" text="Мәселені сипаттап, толық ақпарат беріңіз">
              <div style={{ marginTop: '12px' }}>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Мәселеніңізді қысқаша сиптап, қандай көмек қажет екенін жазыңыз..."
                  required
                  style={{
                    width: '100%',
                    padding: '8px',
                    borderRadius: '6px',
                    border: '1px solid var(--border)',
                    minHeight: '100px',
                    resize: 'vertical',
                    fontSize: '0.9rem',
                    lineHeight: '1.4'
                  }}
                  maxLength={500}
                />
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: '4px' }}>
                  {description.length}/500 таңба
                </div>
              </div>
            </Card>
          </div>

          {/* Жіберу батырмасы */}
          <Card title="Өтінімді жіберу" text="Барлық ақпаратты тексеріп, жіберу батырмасын басыңыз">
            <div style={{ marginTop: '12px' }}>
              <Button 
                type="submit" 
                disabled={isSubmitting || !selectedService || !selectedWorker || !description.trim()}
                style={{ 
                  width: '100%',
                  padding: '12px',
                  fontSize: '1rem',
                  fontWeight: 'bold'
                }}
              >
                {isSubmitting ? 'Жіберілуде...' : 'Өтінімді жіберу'}
              </Button>
              
              <div style={{ 
                marginTop: '12px', 
                padding: '12px', 
                background: 'rgba(99, 102, 241, 0.1)',
                borderRadius: '6px',
                fontSize: '0.9rem',
                color: 'var(--primary)'
              }}>
                <strong>Ескерту:</strong> Өтінім жіберілгеннен кейін маманға хабарлама жіберіледі. 
                Сіз чат арқылы тікелей хабарласа аласыз.
              </div>
            </div>
          </Card>
        </form>
      )}

      {/* Жақындағы өтінімдер */}
      <Card title="Қызметтер туралы" text="Біздің платформадағы қолжетімді қызметтер">
        <div style={{ marginTop: '12px' }}>
          {services.map(service => (
            <div 
              key={service.id}
              style={{
                padding: '12px',
                background: 'var(--bg-soft)',
                borderRadius: '6px',
                marginBottom: '8px'
              }}
            >
              <h4 style={{ margin: '0 0 4px 0', color: 'var(--primary)' }}>
                {service.name}
              </h4>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--muted)' }}>
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}

export default ServiceRequest;
