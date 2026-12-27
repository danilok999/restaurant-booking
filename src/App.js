import { useState } from 'react';
import './App.css';

function getGuestLabel(count) {
  const number = Number(count);
  const lastTwoDigits = number % 100;

  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
    return 'гостей';
  }

  if (number % 10 === 1) {
    return 'гость';
  }

  if (number % 10 >= 2 && number % 10 <= 4) {
    return 'гостя';
  }

  return 'гостей';
}

function App() {
  const [guestInfo, setGuestInfo] = useState(null);
  const [isBooked, setIsBooked] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [guestCount, setGuestCount] = useState('2');
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const tables = Array.from({ length: 18 }, (_, index) => index + 1);
  const guestCountIsValid = Number(guestCount) >= 1 && Number(guestCount) <= 10;

  function cancelBooking() {
    setIsBooked(false);
    setSelectedTable(null);
  }

  function registerGuest(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    setGuestInfo({
      name: formData.get('name').trim(),
      phone: formData.get('phone').trim(),
      email: formData.get('email').trim(),
    });
  }

  return (
    <div className={`app${isDarkTheme ? ' dark-theme' : ''}`}>
      <main className="page">
        <header className="page-header">
          <div className="header-top">
            <div>
              <p className="eyebrow">Итальянский ресторан</p>
              <h1>{guestInfo ? 'Забронируйте столик' : 'Регистрация'}</h1>
              <p>
                {guestInfo
                  ? 'Выберите столик в зале и подтвердите бронирование.'
                  : 'Укажите свои данные, чтобы перейти к бронированию.'}
              </p>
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
          {!guestInfo ? (
            <article className="card registration-card">
              <div className="card-heading">
                <span className="card-label">ПЕРЕД БРОНИРОВАНИЕМ</span>
                <span className="tag">Регистрация</span>
              </div>
              <h2>Данные гостя</h2>
              <p className="hint">Заполните форму, чтобы перейти к выбору столика.</p>
              <form className="registration-form" onSubmit={registerGuest}>
                <label htmlFor="guest-name">Имя</label>
                <input
                  id="guest-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Например, Анна"
                  required
                />
                <label htmlFor="guest-phone">Номер телефона</label>
                <input
                  id="guest-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+7 900 123-45-67"
                  required
                />
                <label htmlFor="guest-email">Электронная почта</label>
                <input
                  id="guest-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  required
                />
                <button className="button" type="submit">
                  Продолжить к бронированию
                </button>
              </form>
            </article>
          ) : (
            <>
              <p className="guest-greeting">Здравствуйте, {guestInfo.name}!</p>
              <article className="card restaurant-card">
                <div className="card-heading">
                  <span className="card-label">БРОНИРОВАНИЕ НА СЕГОДНЯ</span>
                  <span className="tag">Ресторан</span>
                </div>
                <h2>Итальянский сад</h2>
                <p className="details">
                  Сегодня, 19:00 <span>·</span> {guestCount} {getGuestLabel(guestCount)}
                </p>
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
                    <p className="details">
                      Сегодня, 19:00 <span>·</span> {guestCount} {getGuestLabel(guestCount)}
                    </p>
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
                    <label className="guest-count" htmlFor="guest-count">
                      Количество гостей
                      <input
                        id="guest-count"
                        type="number"
                        min="1"
                        max="10"
                        value={guestCount}
                        onChange={(event) => setGuestCount(event.target.value)}
                        aria-describedby={Number(guestCount) > 10 ? 'guest-count-error' : undefined}
                      />
                    </label>
                    {Number(guestCount) > 10 && (
                      <p className="form-error" id="guest-count-error" role="alert">
                        Для бронирования более 10 гостей свяжитесь с администрацией.
                      </p>
                    )}
                    <button
                      className="button"
                      disabled={selectedTable === null || !guestCountIsValid}
                      onClick={() => setIsBooked(true)}
                    >
                      Забронировать столик
                    </button>
                  </div>
                )}
              </article>
            </>
          )}
        </section>

        <footer className="page-footer">
          <span className="footer-dot" aria-hidden="true" />
          Контактные данные не отправляются на сервер
        </footer>
      </main>
    </div>
  );
}

export default App;
