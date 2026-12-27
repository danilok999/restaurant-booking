import { useState } from 'react';
import './App.css';

function App() {
  const [isBooked, setIsBooked] = useState(false);
  const [isOrderPlaced, setIsOrderPlaced] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  return (
    <div className={`app${isDarkTheme ? ' dark-theme' : ''}`}>
      <main className="page">
        <header className="page-header">
          <div className="header-top">
            <div>
              <p className="eyebrow">Практика работы с состоянием React</p>
              <h1>Бронирование и заказы</h1>
              <p>Интерфейс меняется в зависимости от ваших действий.</p>
            </div>
            <button
              className="theme-button"
              type="button"
              aria-pressed={isDarkTheme}
              onClick={() => setIsDarkTheme(!isDarkTheme)}
            >
              {isDarkTheme ? '☀ Светлая тема' : '☾ Тёмная тема'}
            </button>
          </div>
        </header>

        <section className="cards" aria-label="Бронирование и заказы">
          <article className="card restaurant-card">
            <div className="card-heading">
              <span className="card-label">ПЛАНЫ НА СЕГОДНЯ</span>
              <span className="tag">Ресторан</span>
            </div>
            <h2>Итальянский сад</h2>
            <p className="details">Сегодня, 19:00 <span>·</span> 2 гостя</p>
            <p className="price"><strong>€45</strong> средний чек</p>

            {isBooked ? (
              <div className="state-block">
                <div className="status">
                  <span className="status-dot" aria-hidden="true" />
                  <span>Бронирование подтверждено</span>
                </div>
                <p className="success-message" role="status">Вы забронировали столик!</p>
                <button className="button button-secondary" onClick={() => setIsBooked(false)}>
                  Отменить бронирование
                </button>
              </div>
            ) : (
              <div className="state-block">
                <p className="hint">Столик на двоих ждёт вас.</p>
                <button className="button" onClick={() => setIsBooked(true)}>
                  Забронировать столик
                </button>
              </div>
            )}
          </article>

          <article className="card order-card">
            <div className="card-heading">
              <span className="card-label">ВАШ АККАУНТ</span>
              <span className="tag">Заказ</span>
            </div>
            <h2>Мой заказ</h2>

            {isOrderPlaced ? (
              <div className="state-block">
                <div className="status">
                  <span className="status-dot" aria-hidden="true" />
                  <span>Заказ оформлен</span>
                </div>
                <div className="order-details">
                  <span className="shoe-icon" aria-hidden="true">N</span>
                  <div>
                    <strong>Кроссовки Nike</strong>
                    <p>1 товар <span>·</span> Доставка за 2–4 дня</p>
                  </div>
                  <strong>€120</strong>
                </div>
                <button className="button button-secondary" onClick={() => setIsOrderPlaced(false)}>
                  Отменить заказ
                </button>
              </div>
            ) : (
              <div className="state-block">
                <p className="hint">Вы ещё не оформили заказ.</p>
                <button className="button" onClick={() => setIsOrderPlaced(true)}>
                  Оформить заказ
                </button>
              </div>
            )}
          </article>
        </section>

        <footer className="page-footer">
          <span className="footer-dot" aria-hidden="true" />
          Два независимых примера условного отображения
        </footer>
      </main>
    </div>
  );
}

export default App;
