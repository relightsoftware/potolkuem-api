interface OrderSummary {
  items: Array<{ quantity: number; price: number; product: { name: string } }>;
  promoCode: string | null;
  discount: number;
  totalAmount: number;
  delivery: { sum: number | null } | null;
}

export function orderNotificationRows(order: OrderSummary): Record<string, string> {
  const money = (kopecks: number) =>
    `${(kopecks / 100).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₽`;
  const rows: Record<string, string> = {};
  order.items.forEach((item, index) => {
    rows[`Позиция ${index + 1}: ${item.product.name}`] =
      `${item.quantity} шт. × ${money(item.price)} = ${money(item.price * item.quantity)}`;
  });
  rows['Сумма товаров до скидки'] = money(order.items.reduce((sum, item) => sum + item.price * item.quantity, 0));
  rows['Промокод'] = order.promoCode || 'Не применён';
  rows['Скидка по промокоду'] = money(order.discount);
  // В заказе суммы хранятся в копейках, а стоимость доставки — в рублях.
  rows['Стоимость доставки'] = money(Math.round((order.delivery?.sum || 0) * 100));
  rows['Итого к оплате'] = money(order.totalAmount);
  return rows;
}
