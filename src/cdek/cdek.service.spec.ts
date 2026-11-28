import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { CdekService } from './cdek.service';
import { PrismaService } from '../prisma/prisma.service';

jest.mock('axios');

describe('CdekService.create', () => {
  const post = axios.post as jest.MockedFunction<typeof axios.post>;

  beforeEach(() => {
    jest.resetAllMocks();
    post.mockImplementation(async (url, body) => {
      if (String(url).endsWith('/oauth/token')) {
        return { data: { access_token: 'test-token', expires_in: 3600 } };
      }
      // Exercise the JSON serialization performed by Axios before sending.
      JSON.stringify(body);
      return { data: {} };
    });
  });

  it.each(['COURIER', 'PICKUP_POINT'])(
    'serializes a %s order read from Prisma',
    async (method) => {
      const config = {
        getOrThrow: jest.fn().mockReturnValue('https://cdek.example'),
      } as unknown as ConfigService;
      const service = new CdekService(config, {} as PrismaService);

      await service.create({
        id: 'order-1',
        customerName: 'Тест',
        customerEmail: 'test@example.com',
        customerPhone: '+79990000000',
        delivery: {
          method,
          cityCode: BigInt(44),
          courierAddres: 'Москва, тестовый адрес',
          pickupPointCode: 'MSK1',
        },
        items: [{
          id: 'item-1',
          quantity: 1,
          price: 10000,
          product: { name: 'Игра', weight: 500, length: 10, width: 10, height: 10 },
        }],
      });

      const body = post.mock.calls[1][1] as any;
      if (method === 'COURIER') {
        expect(body.to_location).toEqual({
          code: 44,
          address: 'Москва, тестовый адрес',
        });
        expect(body.tariff_code).toBe(137);
      } else {
        expect(body.delivery_point).toBe('MSK1');
        expect(body.tariff_code).toBe(136);
      }
    },
  );
});
