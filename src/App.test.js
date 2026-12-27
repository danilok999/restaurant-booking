import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from './App';

function registerGuest() {
  fireEvent.change(screen.getByLabelText('Имя'), { target: { value: 'Анна' } });
  fireEvent.change(screen.getByLabelText('Номер телефона'), { target: { value: '+79001234567' } });
  fireEvent.change(screen.getByLabelText('Электронная почта'), {
    target: { value: 'anna@example.com' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Продолжить к бронированию' }));
}

test('регистрация открывает зал из 18 столиков', () => {
  render(<App />);

  expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  registerGuest();
  expect(screen.getByText('Здравствуйте, Анна!')).toBeInTheDocument();

  const tables = screen.getAllByRole('checkbox');
  expect(tables).toHaveLength(18);
  expect(screen.getByRole('button', { name: 'Забронировать столик' })).toBeDisabled();
});

test('можно выбрать столик и количество гостей, подтвердить и отменить бронирование', () => {
  render(<App />);
  registerGuest();

  fireEvent.click(screen.getByRole('checkbox', { name: 'Столик 7' }));
  expect(screen.getByRole('button', { name: 'Забронировать столик' })).toBeEnabled();
  fireEvent.click(screen.getByRole('checkbox', { name: 'Столик 12' }));
  expect(screen.getByRole('checkbox', { name: 'Столик 7' })).not.toBeChecked();
  expect(screen.getByRole('checkbox', { name: 'Столик 12' })).toBeChecked();

  fireEvent.change(screen.getByLabelText('Количество гостей'), { target: { value: '11' } });
  expect(screen.getByRole('alert')).toHaveTextContent('свяжитесь с администрацией');
  expect(screen.getByRole('button', { name: 'Забронировать столик' })).toBeDisabled();

  fireEvent.change(screen.getByLabelText('Количество гостей'), { target: { value: '4' } });
  expect(screen.getByRole('button', { name: 'Забронировать столик' })).toBeEnabled();
  fireEvent.click(screen.getByRole('button', { name: 'Забронировать столик' }));
  expect(screen.getByRole('status')).toHaveTextContent('Вы забронировали столик №12!');
  expect(screen.getAllByText(/4 гостя/)).toHaveLength(2);
  expect(screen.getByText('Бронирование подтверждено')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Отменить бронирование' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Отменить бронирование' }));
  expect(screen.queryByText('Вы забронировали столик №12!')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Забронировать столик' })).toBeInTheDocument();
  expect(screen.getAllByRole('checkbox')).toHaveLength(18);
  expect(screen.getAllByRole('checkbox').every((table) => !table.checked)).toBe(true);
});

test('заказ в интерфейсе отсутствует', () => {
  render(<App />);

  expect(screen.queryByText('Заказ')).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Оформить заказ' })).not.toBeInTheDocument();
});

test('выбранные блюда показываются на вкладке оплаты и можно выбрать способ оплаты', () => {
  render(<App />);
  registerGuest();

  fireEvent.click(screen.getByRole('tab', { name: 'Меню' }));
  expect(screen.getByRole('heading', { name: 'Меню для всей семьи' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Детям до 6 лет' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Детям от 6 до 14 лет' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Подросткам от 14 до 18 лет' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Взрослым от 18 до 90+ лет' })).toBeInTheDocument();
  expect(screen.getAllByRole('checkbox')).toHaveLength(20);
  fireEvent.click(screen.getByRole('checkbox', { name: 'Добавить: Овощной суп-пюре' }));
  fireEvent.click(screen.getByRole('checkbox', { name: 'Добавить: Утка по-пекински' }));
  expect(screen.getByText('€34.00')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('tab', { name: 'Оплата' }));
  expect(screen.getByText('Овощной суп-пюре')).toBeInTheDocument();
  expect(screen.getByText('Утка по-пекински')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Подтвердить способ оплаты' })).toBeEnabled();

  fireEvent.click(screen.getByRole('button', { name: 'Наличные в ресторане' }));
  fireEvent.click(screen.getByRole('button', { name: 'Подтвердить способ оплаты' }));
  expect(screen.getByRole('status')).toHaveTextContent('наличные в ресторане');
  expect(screen.getByRole('status')).toHaveTextContent('оплата не выполняется');
});

test('переключатель меняет тему', () => {
  render(<App />);

  const themeButton = screen.getByRole('button', { name: '☾ Тёмная тема' });
  fireEvent.click(themeButton);

  expect(screen.getByRole('button', { name: '☀ Светлая тема' })).toHaveAttribute('aria-pressed', 'true');
});
