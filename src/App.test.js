import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from './App';

test('бронирование можно подтвердить и отменить', () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: 'Забронировать столик' }));
  expect(screen.getByRole('status')).toHaveTextContent('Вы забронировали столик!');
  expect(screen.getByText('Бронирование подтверждено')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Отменить бронирование' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Отменить бронирование' }));
  expect(screen.queryByText('Вы забронировали столик!')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Забронировать столик' })).toBeInTheDocument();
});

test('карточка заказа переключается между оформлением и отменой заказа', () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: 'Оформить заказ' }));
  expect(screen.getByText('Заказ оформлен')).toBeInTheDocument();
  expect(screen.getByText('Кроссовки Nike')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Отменить заказ' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Отменить заказ' }));
  expect(screen.queryByText('Заказ оформлен')).not.toBeInTheDocument();
  expect(screen.queryByText('Кроссовки Nike')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Оформить заказ' })).toBeInTheDocument();
});

test('переключатель меняет тему', () => {
  render(<App />);

  const themeButton = screen.getByRole('button', { name: '☾ Тёмная тема' });
  fireEvent.click(themeButton);

  expect(screen.getByRole('button', { name: '☀ Светлая тема' })).toHaveAttribute('aria-pressed', 'true');
});
