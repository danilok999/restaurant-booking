import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from './App';

test('можно выбрать столик, подтвердить и отменить бронирование', () => {
  render(<App />);

  const tables = screen.getAllByRole('checkbox');
  expect(tables).toHaveLength(18);
  expect(screen.getByRole('button', { name: 'Забронировать столик' })).toBeDisabled();

  fireEvent.click(screen.getByRole('checkbox', { name: 'Столик 7' }));
  expect(screen.getByRole('button', { name: 'Забронировать столик' })).toBeEnabled();
  fireEvent.click(screen.getByRole('checkbox', { name: 'Столик 12' }));
  expect(screen.getByRole('checkbox', { name: 'Столик 7' })).not.toBeChecked();
  expect(screen.getByRole('checkbox', { name: 'Столик 12' })).toBeChecked();

  fireEvent.click(screen.getByRole('button', { name: 'Забронировать столик' }));
  expect(screen.getByRole('status')).toHaveTextContent('Вы забронировали столик №12!');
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

  expect(screen.queryByText('Мой заказ')).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Оформить заказ' })).not.toBeInTheDocument();
});

test('переключатель меняет тему', () => {
  render(<App />);

  const themeButton = screen.getByRole('button', { name: '☾ Тёмная тема' });
  fireEvent.click(themeButton);

  expect(screen.getByRole('button', { name: '☀ Светлая тема' })).toHaveAttribute('aria-pressed', 'true');
});
