import { useState } from 'react';
import './App.css';

const menuGroups = [
  {
    id: 'under-six',
    title: 'Детям до 6 лет',
    items: [
      { id: 'vegetable-soup', name: 'Овощной суп-пюре', description: 'Нежный крем-суп из овощей', price: 6 },
      { id: 'mini-meatballs', name: 'Фрикадельки с пюре', description: 'Куриные фрикадельки и картофельное пюре', price: 8 },
      { id: 'fruit-bowl', name: 'Фруктовая тарелка', description: 'Свежие сезонные фрукты', price: 5 },
    ],
  },
  {
    id: 'children',
    title: 'Детям от 6 до 14 лет',
    items: [
      { id: 'mini-pizza', name: 'Мини-пицца', description: 'Томаты и моцарелла', price: 9 },
      { id: 'cheese-pasta', name: 'Паста с сыром', description: 'Паста в нежном сырном соусе', price: 8 },
      { id: 'chicken-bites', name: 'Куриные кусочки', description: 'Курица с картофельными дольками', price: 10 },
    ],
  },
  {
    id: 'teenagers',
    title: 'Подросткам от 14 до 18 лет',
    items: [
      { id: 'classic-burger', name: 'Бургер с картофелем', description: 'Котлета, овощи и картофельные дольки', price: 15 },
      { id: 'carbonara', name: 'Паста «Карбонара»', description: 'Паста, сливочный соус, пармезан', price: 16 },
      { id: 'caesar', name: 'Салат «Цезарь»', description: 'Курица, салат романо, соус', price: 12 },
    ],
  },
  {
    id: 'adults',
    title: 'Взрослым от 18 до 90+ лет',
    items: [
      { id: 'margherita', name: 'Пицца «Маргарита»', description: 'Томаты, моцарелла, базилик', price: 14 },
      { id: 'seafood-pasta', name: 'Паста с морепродуктами', description: 'Паста, морепродукты, томатный соус', price: 19 },
      { id: 'tiramisu', name: 'Тирамису', description: 'Кофе, маскарпоне, какао', price: 8 },
    ],
  },
];
const menuItems = menuGroups.flatMap((group) => group.items);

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
  const [activeTab, setActiveTab] = useState('booking');
  const [selectedMenuItems, setSelectedMenuItems] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const tables = Array.from({ length: 18 }, (_, index) => index + 1);
  const guestCountIsValid = Number(guestCount) >= 1 && Number(guestCount) <= 10;
  const selectedDishes = menuItems.filter((item) => selectedMenuItems.includes(item.id));
  const menuTotal = selectedDishes.reduce((total, item) => total + item.price, 0);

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

  function toggleMenuItem(itemId) {
    setSelectedMenuItems((items) => (
      items.includes(itemId)
        ? items.filter((id) => id !== itemId)
        : [...items, itemId]
    ));
    setPaymentConfirmed(false);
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
              <nav className="tab-bar" role="tablist" aria-label="Разделы ресторана">
                <button
                  className={`tab-button${activeTab === 'booking' ? ' active' : ''}`}
                  id="booking-tab"
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'booking'}
                  aria-controls="booking-panel"
                  onClick={() => setActiveTab('booking')}
                >
                  Бронирование
                </button>
                <button
                  className={`tab-button${activeTab === 'menu' ? ' active' : ''}`}
                  id="menu-tab"
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'menu'}
                  aria-controls="menu-panel"
                  onClick={() => setActiveTab('menu')}
                >
                  Меню
                </button>
                <button
                  className={`tab-button${activeTab === 'payment' ? ' active' : ''}`}
                  id="payment-tab"
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'payment'}
                  aria-controls="payment-panel"
                  onClick={() => setActiveTab('payment')}
                >
                  Оплата
                </button>
              </nav>

              {activeTab === 'booking' && (
              <article className="card restaurant-card" id="booking-panel" role="tabpanel" aria-labelledby="booking-tab">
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
              )}

              {activeTab === 'menu' && (
                <article className="card restaurant-card tab-panel" id="menu-panel" role="tabpanel" aria-labelledby="menu-tab">
                  <div className="card-heading">
                    <span className="card-label">КУХНЯ РЕСТОРАНА</span>
                    <span className="tag">{selectedDishes.length} выбрано</span>
                  </div>
                    <h2>Меню для всей семьи</h2>
                    <p className="hint">Выберите блюда в подходящем возрастном разделе.</p>
                    <div className="menu-sections">
                      {menuGroups.map((group) => (
                        <section className="menu-section" key={group.id} aria-labelledby={`${group.id}-heading`}>
                          <h3 id={`${group.id}-heading`}>{group.title}</h3>
                          <div className="menu-grid">
                            {group.items.map((item) => (
                              <label
                                className={`menu-item${selectedMenuItems.includes(item.id) ? ' selected' : ''}`}
                                key={item.id}
                              >
                                <span className="menu-copy">
                                  <strong>{item.name}</strong>
                                  <span>{item.description}</span>
                                </span>
                                <span className="menu-choice">
                                  <strong>€{item.price}</strong>
                                  <input
                                    type="checkbox"
                                    aria-label={`Добавить: ${item.name}`}
                                    checked={selectedMenuItems.includes(item.id)}
                                    onChange={() => toggleMenuItem(item.id)}
                                  />
                                </span>
                              </label>
                            ))}
                          </div>
                        </section>
                      ))}
                    </div>
                  <div className="menu-total">
                    <span>Сумма выбранных блюд</span>
                    <strong>€{menuTotal.toFixed(2)}</strong>
                  </div>
                </article>
              )}

              {activeTab === 'payment' && (
                <article className="card restaurant-card tab-panel" id="payment-panel" role="tabpanel" aria-labelledby="payment-tab">
                  <div className="card-heading">
                    <span className="card-label">ДЕМОНСТРАЦИОННЫЙ РЕЖИМ</span>
                    <span className="tag">Без списания</span>
                  </div>
                  <h2>Оплата</h2>
                  <p className="hint">
                    Выберите способ оплаты. Данные карты не запрашиваются, реальные платежи не выполняются.
                  </p>
                  <div className="payment-summary">
                    <strong>Выбранные блюда</strong>
                    {selectedDishes.length === 0 ? (
                      <p className="hint">Сначала выберите блюда во вкладке «Меню».</p>
                    ) : (
                      selectedDishes.map((item) => (
                        <div className="payment-item" key={item.id}>
                          <span>{item.name}</span>
                          <strong>€{item.price}</strong>
                        </div>
                      ))
                    )}
                    <div className="menu-total">
                      <span>Итого</span>
                      <strong>€{menuTotal.toFixed(2)}</strong>
                    </div>
                  </div>
                  <div className="payment-methods" role="group" aria-label="Способ оплаты">
                    <button
                      className={`payment-method${paymentMethod === 'card' ? ' selected' : ''}`}
                      type="button"
                      aria-pressed={paymentMethod === 'card'}
                      onClick={() => {
                        setPaymentMethod('card');
                        setPaymentConfirmed(false);
                      }}
                    >
                      Банковская карта
                    </button>
                    <button
                      className={`payment-method${paymentMethod === 'cash' ? ' selected' : ''}`}
                      type="button"
                      aria-pressed={paymentMethod === 'cash'}
                      onClick={() => {
                        setPaymentMethod('cash');
                        setPaymentConfirmed(false);
                      }}
                    >
                      Наличные в ресторане
                    </button>
                  </div>
                  <button
                    className="button"
                    type="button"
                    disabled={selectedDishes.length === 0}
                    onClick={() => setPaymentConfirmed(true)}
                  >
                    Подтвердить способ оплаты
                  </button>
                  {paymentConfirmed && (
                    <p className="success-message" role="status">
                      Выбран способ оплаты: {paymentMethod === 'card' ? 'банковская карта' : 'наличные в ресторане'}.
                      Это демонстрация — оплата не выполняется.
                    </p>
                  )}
                </article>
              )}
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
