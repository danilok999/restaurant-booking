import { fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from './App';

const originalFetch = global.fetch;

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      result: 'success',
      time_last_update_utc: 'Sun, 27 Dec 2026 00:02:31 +0000',
      time_next_update_unix: Math.floor(Date.now() / 1000) + 86_400,
      rates: { RUB: 90, CNY: 7.2 },
    }),
  });
});

afterEach(() => {
  global.fetch = originalFetch;
});

async function renderApp() {
  render(<App />);
  await screen.findByText(/Курс обновлён/);
}

async function registerGuest() {
  fireEvent.change(screen.getByLabelText('Имя'), { target: { value: 'Анна' } });
  fireEvent.change(screen.getByLabelText('Номер телефона'), { target: { value: '+79001234567' } });
  fireEvent.change(screen.getByLabelText('Электронная почта'), {
    target: { value: 'anna@example.com' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Продолжить к бронированию' }));
}

test('регистрация открывает зал из 18 столиков', async () => {
  await renderApp();

  expect(document.querySelector('.dragon-frame')).toHaveAttribute('aria-hidden', 'true');
  expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Имя'), { target: { value: '  ' } });
  expect(screen.getByLabelText('Имя')).toBeInvalid();
  await registerGuest();
  expect(screen.getByText('Здравствуйте, Анна!')).toBeInTheDocument();

  screen.getAllByRole('tab').forEach((tab) => {
    expect(document.getElementById(tab.getAttribute('aria-controls'))).toBeInTheDocument();
  });
  const tables = screen.getAllByRole('checkbox');
  expect(tables).toHaveLength(18);
  expect(screen.getByRole('button', { name: 'Забронировать столик' })).toBeDisabled();
});

test('можно выбрать столик и количество гостей, подтвердить и отменить бронирование', async () => {
  await renderApp();
  await registerGuest();

  fireEvent.click(screen.getByRole('checkbox', { name: 'Столик 7' }));
  expect(screen.getByRole('button', { name: 'Забронировать столик' })).toBeEnabled();
  fireEvent.click(screen.getByRole('checkbox', { name: 'Столик 12' }));
  expect(screen.getByRole('checkbox', { name: 'Столик 7' })).not.toBeChecked();
  expect(screen.getByRole('checkbox', { name: 'Столик 12' })).toBeChecked();

  const timeInput = screen.getByLabelText('Время бронирования');
  expect(timeInput).toHaveValue('19:00');
  expect(timeInput).toHaveAttribute('min', '12:00');
  expect(timeInput).toHaveAttribute('max', '22:00');
  expect(timeInput).toHaveAttribute('step', '1800');
  fireEvent.change(timeInput, { target: { value: '18:30' } });
  expect(screen.getByText(/Сегодня, 18:30/)).toBeInTheDocument();
  fireEvent.change(timeInput, { target: { value: '22:30' } });
  expect(screen.getByRole('alert')).toHaveTextContent('Выберите доступное время');
  expect(screen.getByRole('button', { name: 'Забронировать столик' })).toBeDisabled();
  fireEvent.change(timeInput, { target: { value: '18:15' } });
  expect(screen.getByRole('alert')).toHaveTextContent('Выберите доступное время');
  fireEvent.change(timeInput, { target: { value: '18:30' } });

  fireEvent.change(screen.getByLabelText('Количество гостей'), { target: { value: '11' } });
  expect(screen.getByRole('alert')).toHaveTextContent('свяжитесь с администрацией');
  expect(screen.getByRole('button', { name: 'Забронировать столик' })).toBeDisabled();

  fireEvent.change(screen.getByLabelText('Количество гостей'), { target: { value: '2.5' } });
  expect(screen.getByRole('alert')).toHaveTextContent('Введите целое число гостей от 1 до 10');
  expect(screen.getByRole('button', { name: 'Забронировать столик' })).toBeDisabled();

  fireEvent.change(screen.getByLabelText('Количество гостей'), { target: { value: '4' } });
  expect(screen.getByRole('button', { name: 'Забронировать столик' })).toBeEnabled();
  fireEvent.click(screen.getByRole('button', { name: 'Забронировать столик' }));
  expect(screen.getByText(/Вы забронировали столик №12!/)).toBeInTheDocument();
  expect(screen.getAllByText(/Сегодня, 18:30/)).toHaveLength(2);
  expect(screen.getAllByText(/4 гостя/)).toHaveLength(2);
  expect(screen.getByText('Бронирование подтверждено')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Отменить бронирование' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Отменить бронирование' }));
  expect(screen.queryByText('Вы забронировали столик №12!')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Забронировать столик' })).toBeInTheDocument();
  expect(screen.getAllByRole('checkbox')).toHaveLength(18);
  expect(screen.getAllByRole('checkbox').every((table) => !table.checked)).toBe(true);
});

test('заказ в интерфейсе отсутствует', async () => {
  await renderApp();

  expect(screen.queryByText('Заказ')).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Оформить заказ' })).not.toBeInTheDocument();
});

test('выбранные блюда показываются на вкладке оплаты и можно выбрать способ оплаты', async () => {
  await renderApp();
  await registerGuest();

  fireEvent.click(screen.getByRole('tab', { name: 'Меню' }));
  expect(screen.getByRole('heading', { name: 'Меню для всей семьи' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Детям до 6 лет' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Детям от 6 до 14 лет' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Подросткам от 14 до 18 лет' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Взрослым от 18 до 90+ лет' })).toBeInTheDocument();
  expect(screen.getAllByRole('checkbox')).toHaveLength(20);
  fireEvent.click(screen.getByRole('checkbox', { name: 'Добавить: Овощной суп-пюре' }));
  fireEvent.click(screen.getByRole('checkbox', { name: 'Добавить: Утка по-пекински' }));
  const menuPanel = within(screen.getByRole('tabpanel', { name: 'Меню' }));
  expect(menuPanel.getByText(/3\s*060 ₽/)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('tab', { name: 'Оплата' }));
  const paymentPanel = within(screen.getByRole('tabpanel', { name: 'Оплата' }));
  expect(paymentPanel.getByText('Овощной суп-пюре')).toBeInTheDocument();
  expect(paymentPanel.getByText('Утка по-пекински')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Российские рубли \(₽\).*1 € = 90 ₽/ })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: 'Подтвердить способ оплаты' })).toBeEnabled();

  fireEvent.click(screen.getByRole('button', { name: /Китайские юани \(¥\)/ }));
  expect(paymentPanel.getByText('244,8 ¥')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Наличные в ресторане' }));
  fireEvent.click(screen.getByRole('button', { name: 'Подтвердить способ оплаты' }));
  expect(screen.getByText(/Выбран способ оплаты: наличные в ресторане/)).toBeInTheDocument();
  expect(screen.getByText(/оплата не выполняется/)).toBeInTheDocument();
});

test('ошибка курса отображается и позволяет повторить загрузку', async () => {
  global.fetch.mockRejectedValueOnce(new Error('Ошибка сети'));
  render(<App />);

  expect(await screen.findByRole('alert')).toHaveTextContent('Не удалось получить актуальный курс валют');
  fireEvent.click(screen.getByRole('button', { name: 'Повторить загрузку курса' }));
  expect(await screen.findByText(/Курс обновлён/)).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledTimes(2);
});

test('некорректный курс не используется и его можно загрузить повторно', async () => {
  global.fetch.mockResolvedValueOnce({
    ok: true,
    json: async () => ({
      result: 'success',
      time_last_update_utc: 'not a date',
      time_next_update_unix: 0,
      rates: { RUB: -1, CNY: 0 },
    }),
  });
  render(<App />);

  expect(await screen.findByRole('alert')).toHaveTextContent('Цены в рублях и юанях временно недоступны');
  fireEvent.click(screen.getByRole('button', { name: 'Повторить загрузку курса' }));
  expect(await screen.findByText(/Курс обновлён/)).toBeInTheDocument();
});

test('используется нейтральная тема без переключателя', async () => {
  await renderApp();

  expect(screen.queryByRole('button', { name: /тёмная тема|светлая тема/i })).not.toBeInTheDocument();
  expect(document.querySelector('.app')).not.toHaveClass('dark-theme');
});
