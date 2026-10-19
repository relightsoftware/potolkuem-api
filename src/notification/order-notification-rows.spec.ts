import { orderNotificationRows } from './order-notification-rows';

describe('order notification table', () => {
  it('shows quantities, saved prices, promo discount, delivery and total in rubles', () => {
    const rows = orderNotificationRows({
      items: [
        { product: { name: 'Классика' }, quantity: 2, price: 100050 },
        { product: { name: 'Диалекты' }, quantity: 1, price: 50000 },
      ],
      promoCode: 'WELCOME10', discount: 25010,
      delivery: { sum: 300.5 }, totalAmount: 255140,
    });
    const normalized = Object.fromEntries(Object.entries(rows).map(([key, value]) => [key, value.replace(/\u00a0/g, ' ')]));
    expect(normalized).toEqual({
      'Позиция 1: Классика': '2 шт. × 1 000,50 ₽ = 2 001,00 ₽',
      'Позиция 2: Диалекты': '1 шт. × 500,00 ₽ = 500,00 ₽',
      'Сумма товаров до скидки': '2 501,00 ₽',
      'Промокод': 'WELCOME10',
      'Скидка по промокоду': '250,10 ₽',
      'Стоимость доставки': '300,50 ₽',
      'Итого к оплате': '2 551,40 ₽',
    });
  });

  it('explicitly shows no promo code and zero discount and delivery', () => {
    const rows = orderNotificationRows({
      items: [{ product: { name: 'Игра' }, quantity: 1, price: 10000 }],
      promoCode: null, discount: 0, delivery: null, totalAmount: 10000,
    });
    expect(rows['Промокод']).toBe('Не применён');
    expect(rows['Скидка по промокоду']).toBe('0,00 ₽');
    expect(rows['Стоимость доставки']).toBe('0,00 ₽');
    expect(rows['Итого к оплате']).toBe('100,00 ₽');
  });
});
