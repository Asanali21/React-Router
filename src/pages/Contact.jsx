import Card from '../components/Card';
import Button from '../components/Button';

function Contact() {
  return (
    <section>
      <h2 className="page-title">Байланыс</h2>
      <p className="page-text">QyzmetTap платформасымен байланысу үшін қолайлы каналдар</p>

      <div className="grid">
        <Card title="Бас кеңсе" text="Алматы қаласы, Байзаков көшесі, 123">
          <p style={{ margin: '8px 0', color: 'var(--muted)' }}>
            Жұмыс уақыты: Дс-жм 9:00 - 18:00
          </p>
        </Card>

        <Card title="Телефон" text="+7 (727) 345-67-89">
          <p style={{ margin: '8px 0', color: 'var(--muted)' }}>
            Жедел көмек: +7 (777) 123-45-67
          </p>
        </Card>

        <Card title="Электронды пошта" text="info@qyzhmettapp.kz">
          <p style={{ margin: '8px 0', color: 'var(--muted)' }}>
            Қолдау: support@qyzhmettapp.kz
          </p>
        </Card>

        <Card title="Әлеуметтік желілер" text="Бізді әлеуметтік желілерде табыңыз">
          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <Button size="small">Instagram</Button>
            <Button size="small">Facebook</Button>
            <Button size="small">Telegram</Button>
          </div>
        </Card>

        <Card title="Хабарлама қалдыру" text="Сұрағыңызды жіберіңіз, біз жауап береміз">
          <form style={{ marginTop: '12px' }}>
            <input
              type="text"
              placeholder="Атыңыз"
              style={{
                width: '100%',
                padding: '8px',
                marginBottom: '10px',
                borderRadius: '6px',
                border: '1px solid var(--border)'
              }}
            />
            <input
              type="email"
              placeholder="Email"
              style={{
                width: '100%',
                padding: '8px',
                marginBottom: '10px',
                borderRadius: '6px',
                border: '1px solid var(--border)'
              }}
            />
            <textarea
              placeholder="Хабарламаңыз"
              rows="4"
              style={{
                width: '100%',
                padding: '8px',
                marginBottom: '12px',
                borderRadius: '6px',
                border: '1px solid var(--border)',
                resize: 'vertical'
              }}
            />
            <Button type="submit">Жіберу</Button>
          </form>
        </Card>

        <Card title="Жұмысқа қабылдау" text="Командамызға қосылыңыз!">
          <p style={{ margin: '8px 0', color: 'var(--muted)' }}>
            HR: hr@qyzhmettapp.kz
          </p>
          <p style={{ margin: '8px 0', color: 'var(--muted)' }}>
            Вакансиялар: careers@qyzhmettapp.kz
          </p>
        </Card>
      </div>
    </section>
  );
}

export default Contact;
