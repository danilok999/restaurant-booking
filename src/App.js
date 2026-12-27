import { useState } from 'react';
import './App.css';

function App() {
  const [isBooked, setIsBooked] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const tables = Array.from({ length: 18 }, (_, index) => index + 1);

  function cancelBooking() {
    setIsBooked(false);
    setSelectedTable(null);
  }

  return (
    <div className={`app${isDarkTheme ? ' dark-theme' : ''}`}>
      <main className="page">
        <header className="page-header">
          <div className="header-top">
            <div>
              <p className="eyebrow">Итальянский ресторан</p>
              <h1>Забронируйте столик</h1>
              <p>Выберите столик в зале и подтвердите бронирование.</p>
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

        <section aria-label="Бронирование столика">
          <article className="card restaurant-card">
            <div className="card-heading">
              <span className="card-label">БРОНИРОВАНИЕ НА СЕГОДНЯ</span>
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
                <p className="success-message" role="status">
                  Вы забронировали столик №{selectedTable}!
                </p>
                <p className="details">Сегодня, 19:00 <span>·</span> 2 гостя</p>
                <div className="state-actions">
                  <span className="tag">Столик №{selectedTable}</span>
                  <button className="button button-secondary" onClick={cancelBooking}>
                    Отменить бронирование
                  </button>
                </div>
              </div>
            ) : (
              <div className="state-block">
                <div className="hall-heading">
                  <h3>Зал ресторана</h3>
                  <span className="hint">18 столиков</span>
                </div>
                <p className="hint">Отметьте один свободный столик.</p>
                <div className="table-grid" role="group" aria-label="Выбор столика">
                  {tables.map((table) => (
                    <label
                      className={`table-option${selectedTable === table ? ' selected' : ''}`}
                      key={table}
                    >
                      <span>Столик</span>
                      <strong>{table}</strong>
                      <input
                        type="checkbox"
                        aria-label={`Столик ${table}`}
                        checked={selectedTable === table}
                        onChange={() => setSelectedTable(selectedTable === table ? null : table)}
                      />
                    </label>
                  ))}
                </div>
                <button
                  className="button"
                  disabled={selectedTable === null}
                  onClick={() => setIsBooked(true)}
                >
                  Забронировать столик
                </button>
              </div>
            )}
          </article>
        </section>

        <footer className="page-footer">
          <span className="footer-dot" aria-hidden="true" />
          Выберите столик, чтобы оформить бронирование
        </footer>
      </main>
    </div>
  );
}

export default App;
