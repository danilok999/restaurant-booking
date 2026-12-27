import { useEffect, useState } from 'react';
import dragonFrame from './dragon-frame.svg';
import './App.css';

const menuGroups = [
  {
    id: 'under-six',
    title: 'Детям до 6 лет',
    items: [
      { id: 'vegetable-soup', name: 'Овощной суп-пюре', description: 'Нежный крем-суп из овощей', price: 6 },
      { id: 'rice-porridge', name: 'Рисовая каша', description: 'Мягкий рис и молоко', price: 5 },
      { id: 'mini-meatballs', name: 'Куриные фрикадельки с рисом', description: 'Паровые фрикадельки и рис', price: 8 },
      { id: 'soft-noodles', name: 'Мягкая лапша с овощами', description: 'Лапша с морковью и кабачком', price: 7 },
      { id: 'fruit-bowl', name: 'Фруктовая тарелка', description: 'Свежие сезонные фрукты', price: 5 },
    ],
  },
  {
    id: 'children',
    title: 'Детям от 6 до 14 лет',
    items: [
      { id: 'jiaozi-chicken', name: 'Цзяоцзы с курицей', description: 'Китайские пельмени с курицей', price: 10 },
      { id: 'chicken-noodles', name: 'Лапша с курицей', description: 'Лапша с курицей и овощами', price: 11 },
      { id: 'sweet-sour-chicken', name: 'Курица в кисло-сладком соусе', description: 'Курица с рисом', price: 12 },
      { id: 'bao-chicken', name: 'Баоцзы с курицей', description: 'Паровые булочки с куриной начинкой', price: 9 },
      { id: 'spring-rolls', name: 'Весенние роллы', description: 'Хрустящие роллы с овощами', price: 8 },
    ],
  },
  {
    id: 'teenagers',
    title: 'Подросткам от 14 до 18 лет',
    items: [
      { id: 'kung-pao', name: 'Курица кунг-пао с рисом', description: 'Курица, овощи и арахис', price: 15 },
      { id: 'beef-noodles', name: 'Говядина с лапшой', description: 'Обжаренная говядина с овощами', price: 17 },
      { id: 'shrimp-rice', name: 'Жареный рис с креветками', description: 'Рис, креветки и яйцо', price: 16 },
      { id: 'jiaozi-beef', name: 'Цзяоцзы с говядиной', description: 'Китайские пельмени с говядиной', price: 14 },
      { id: 'sichuan-noodles', name: 'Лапша по-сычуаньски', description: 'Острая лапша с овощами', price: 15 },
    ],
  },
  {
    id: 'adults',
    title: 'Взрослым от 18 до 90+ лет',
    items: [
      { id: 'peking-duck', name: 'Утка по-пекински', description: 'Утка с тонкими блинчиками и соусом', price: 28 },
      { id: 'hoisin-beef', name: 'Говядина в соусе хойсин', description: 'Говядина с овощами и рисом', price: 21 },
      { id: 'shrimp-dim-sum', name: 'Димсам с креветками', description: 'Паровые пельмени с креветками', price: 16 },
      { id: 'mapo-tofu', name: 'Тофу мапо', description: 'Тофу в пряном соусе с рисом', price: 17 },
      { id: 'jasmine-tea', name: 'Жасминовый чай', description: 'Ароматный китайский чай', price: 5 },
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
  const [reservationTime, setReservationTime] = useState('19:00');
  const [activeTab, setActiveTab] = useState('booking');
  const [selectedMenuItems, setSelectedMenuItems] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [currency, setCurrency] = useState('RUB');
  const [exchangeRates, setExchangeRates] = useState(null);
  const [exchangeRateError, setExchangeRateError] = useState('');
  const [isLoadingExchangeRates, setIsLoadingExchangeRates] = useState(true);
  const [exchangeRateRequest, setExchangeRateRequest] = useState(0);
  const tables = Array.from({ length: 18 }, (_, index) => index + 1);
  const guestCountIsValid = Number(guestCount) >= 1 && Number(guestCount) <= 10;
  const reservationTimeIsValid = (
    /^\d{2}:\d{2}$/.test(reservationTime)
    && reservationTime >= '12:00'
    && reservationTime <= '22:00'
    && Number(reservationTime.slice(3)) % 30 === 0
  );
  const selectedDishes = menuItems.filter((item) => selectedMenuItems.includes(item.id));
  const menuTotal = selectedDishes.reduce((total, item) => total + item.price, 0);

  useEffect(() => {
    let refreshTimer;
    let isActive = true;

    async function loadExchangeRates() {
      setIsLoadingExchangeRates(true);

      try {
        const response = await fetch('https://open.er-api.com/v6/latest/EUR');
        if (!response.ok) {
          throw new Error('Сервис курсов валют временно недоступен.');
        }

        const data = await response.json();
        if (
          data.result !== 'success'
          || !Number.isFinite(data.rates?.RUB)
          || !Number.isFinite(data.rates?.CNY)
          || typeof data.time_last_update_utc !== 'string'
          || !Number.isFinite(data.time_next_update_unix)
        ) {
          throw new Error('Сервис курсов валют вернул некорректные данные.');
        }

        if (!isActive) return;

        setExchangeRates({
          RUB: data.rates.RUB,
          CNY: data.rates.CNY,
          updatedAt: data.time_last_update_utc,
        });
        setExchangeRateError('');
        refreshTimer = setTimeout(
          loadExchangeRates,
          Math.max(data.time_next_update_unix * 1000 - Date.now(), 60_000),
        );
      } catch {
        if (!isActive) return;

        setExchangeRateError('Не удалось подключиться к сервису курсов валют. Проверьте интернет и повторите попытку.');
        refreshTimer = setTimeout(loadExchangeRates, 15 * 60_000);
      } finally {
        if (isActive) setIsLoadingExchangeRates(false);
      }
    }

    loadExchangeRates();
    return () => {
      isActive = false;
      clearTimeout(refreshTimer);
    };
  }, [exchangeRateRequest]);

  function formatMoney(amount, targetCurrency = currency) {
    if (!exchangeRates) return '—';

    const symbol = targetCurrency === 'RUB' ? '₽' : '¥';
    const convertedAmount = amount * exchangeRates[targetCurrency];
    return `${new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(convertedAmount)} ${symbol}`;
  }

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
    <div className="app">
      <main className="page">
        <header className="page-header">
          <div className="header-top">
            <div>
              <p className="eyebrow">金龙餐厅 · Китайская кухня</p>
              <h1>{guestInfo ? 'Забронируйте столик' : 'Регистрация'}</h1>
              <p>
                {guestInfo
                  ? 'Выберите столик в зале и подтвердите бронирование.'
                  : 'Укажите свои данные, чтобы перейти к бронированию.'}
              </p>
            </div>
          </div>
        </header>

        <div className="exchange-rate-notice" aria-live="polite">
          {exchangeRates && (
            <p className="hint" role="status">
              Курс обновлён {new Intl.DateTimeFormat('ru-RU', {
                dateStyle: 'medium',
                timeStyle: 'short',
                timeZone: 'UTC',
              }).format(new Date(exchangeRates.updatedAt))} UTC. Курс обновляется ежедневно.
            </p>
          )}
          {!exchangeRates && isLoadingExchangeRates && (
            <p className="hint" role="status">Загружаем актуальный курс валют…</p>
          )}
          {exchangeRateError && (
            <div className="exchange-rate-error" role="alert">
              <span>{exchangeRateError} Цены в рублях и юанях временно недоступны.</span>
              <button
                className="retry-rate-button"
                type="button"
                onClick={() => setExchangeRateRequest((request) => request + 1)}
              >
                Повторить загрузку курса
              </button>
            </div>
          )}
        </div>

        <section aria-label="Бронирование столика">
          {!guestInfo ? (
            <article className="card registration-card">
              <img className="dragon-frame" src={dragonFrame} alt="" aria-hidden="true" />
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
                <h2>金龙餐厅</h2>
                <p className="restaurant-subtitle">Китайский ресторан «Золотой дракон»</p>
                <p className="details">
                  Сегодня, {reservationTime} <span>·</span> {guestCount} {getGuestLabel(guestCount)}
                </p>
                <p className="price"><strong>{formatMoney(45)}</strong> средний чек</p>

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
                      Сегодня, {reservationTime} <span>·</span> {guestCount} {getGuestLabel(guestCount)}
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
                    <label className="guest-count" htmlFor="reservation-time">
                      Время бронирования
                      <input
                        id="reservation-time"
                        type="time"
                        min="12:00"
                        max="22:00"
                        step="1800"
                        value={reservationTime}
                        onChange={(event) => setReservationTime(event.target.value)}
                        aria-invalid={!reservationTimeIsValid}
                        aria-describedby={
                          reservationTimeIsValid
                            ? 'reservation-time-hint'
                            : 'reservation-time-hint reservation-time-error'
                        }
                      />
                    </label>
                    <p className="hint" id="reservation-time-hint">
                      Выберите время с 12:00 до 22:00, шаг — 30 минут.
                    </p>
                    {!reservationTimeIsValid && (
                      <p className="form-error" id="reservation-time-error" role="alert">
                        Выберите доступное время с интервалом 30 минут.
                      </p>
                    )}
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
                      disabled={selectedTable === null || !guestCountIsValid || !reservationTimeIsValid}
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
                                  <strong>{formatMoney(item.price)}</strong>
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
                    <strong>{formatMoney(menuTotal)}</strong>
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
                  <div className="currency-selection">
                    <p className="hint">Валюта оплаты</p>
                    <div className="payment-methods" role="group" aria-label="Валюта оплаты">
                      <button
                        className={`payment-method${currency === 'RUB' ? ' selected' : ''}`}
                        type="button"
                        aria-pressed={currency === 'RUB'}
                        disabled={!exchangeRates}
                        onClick={() => {
                          setCurrency('RUB');
                          setPaymentConfirmed(false);
                        }}
                      >
                        <span>Российские рубли (₽)</span>
                        <small>1 € = {formatMoney(1, 'RUB')}</small>
                      </button>
                      <button
                        className={`payment-method${currency === 'CNY' ? ' selected' : ''}`}
                        type="button"
                        aria-pressed={currency === 'CNY'}
                        disabled={!exchangeRates}
                        onClick={() => {
                          setCurrency('CNY');
                          setPaymentConfirmed(false);
                        }}
                      >
                        <span>Китайские юани (¥)</span>
                        <small>1 € = {formatMoney(1, 'CNY')}</small>
                      </button>
                    </div>
                    <p className="hint currency-update">
                      Курсы берутся у ExchangeRate-API и автоматически обновляются раз в сутки.
                    </p>
                  </div>
                  <div className="payment-summary">
                    <strong>Выбранные блюда</strong>
                    {selectedDishes.length === 0 ? (
                      <p className="hint">Сначала выберите блюда во вкладке «Меню».</p>
                    ) : (
                      selectedDishes.map((item) => (
                        <div className="payment-item" key={item.id}>
                          <span>{item.name}</span>
                          <strong>{formatMoney(item.price)}</strong>
                        </div>
                      ))
                    )}
                    <div className="menu-total">
                      <span>Итого</span>
                      <strong>{formatMoney(menuTotal)}</strong>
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
