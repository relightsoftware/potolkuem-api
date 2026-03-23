export class YookassaWebhookDto {
  type: string;
  event: string;
  object: {
    id: string;
    status: string;
    amount: { value: string; currency: string };
    metadata: { orderId: string };
  };
}
