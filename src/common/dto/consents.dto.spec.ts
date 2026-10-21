import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateOrderDto } from '../../orders/dto/create-order.dto';
import { CreateTicketRequest } from '../../events/tickets/dto/tickets.dto';
import { ConsentsDto } from './consents.dto';

const accepted = { offer: true, privacy: true, personalData: true, transfer: true, marketing: false };

describe('ConsentsDto', () => {
  it('accepts an explicit marketing refusal', async () => {
    expect(await validate(plainToInstance(ConsentsDto, accepted))).toHaveLength(0);
  });

  it.each(['offer', 'privacy', 'personalData', 'transfer'])('requires %s', async key => {
    const errors = await validate(plainToInstance(ConsentsDto, { ...accepted, [key]: false }));
    expect(errors.some(error => error.property === key)).toBe(true);
  });

  it('rejects missing and non-boolean marketing choices', async () => {
    for (const marketing of [undefined, 'false', 0]) {
      const errors = await validate(plainToInstance(ConsentsDto, { ...accepted, marketing }));
      expect(errors.some(error => error.property === 'marketing')).toBe(true);
    }
  });

  it('rejects an order with no consents, including null', async () => {
    for (const consents of [undefined, null]) {
      const errors = await validate(plainToInstance(CreateOrderDto, { consents }));
      expect(errors.some(error => error.property === 'consents')).toBe(true);
    }
  });

  it('rejects array payloads for orders and tickets', async () => {
    for (const dto of [plainToInstance(CreateOrderDto, { consents: [] }), plainToInstance(CreateTicketRequest, { consents: [] })]) {
      const errors = await validate(dto);
      expect(errors.some(error => error.property === 'consents')).toBe(true);
    }
  });

  it('validates nested order consents', async () => {
    const errors = await validate(plainToInstance(CreateOrderDto, { consents: { ...accepted, transfer: false } }));
    expect(errors.find(error => error.property === 'consents')?.children?.some(error => error.property === 'transfer')).toBe(true);
  });
});
