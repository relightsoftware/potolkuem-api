import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { CalculateDto } from './dto/calculate.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CdekService {
  private accessToken: string = null;
  private expiresAt: number = 0;

  private readonly API_URL: string;
  private readonly CLIENT_ID: string;
  private readonly CLIENT_SECRET: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly prismaService: PrismaService,
  ) {
    this.API_URL = configService.getOrThrow<string>('CDEK_API_URL');
    this.CLIENT_ID = configService.getOrThrow<string>('CDEK_CLIENT_ID');
    this.CLIENT_SECRET = configService.getOrThrow<string>('CDEK_CLIENT_SECRET');
  }

  private async getToken(): Promise<string> {
    if (this.accessToken && Date.now() < this.expiresAt - 60000) {
      return this.accessToken;
    }

    try {
      const params = new URLSearchParams();
      params.append('grant_type', 'client_credentials');
      params.append('client_id', this.CLIENT_ID);
      params.append('client_secret', this.CLIENT_SECRET);

      const response = await axios.post(`${this.API_URL}/oauth/token`, params, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });

      this.accessToken = response.data.access_token;
      this.expiresAt = Date.now() + response.data.expires_in * 1000;

      return this.accessToken;
    } catch (error) {
      console.log(error);
      throw new HttpException('CDEK Auth field', HttpStatus.UNAUTHORIZED);
    }
  }

  async getCities(name: string) {
    const token = await this.getToken();
    const response = await axios.get(
      `${this.API_URL}/location/suggest/cities`,
      {
        headers: { Authorization: `Bearer ${token}` },
        params: { name, country_code: 'RU' },
      },
    );

    return response.data;
  }

  async getDeliveryPoints(cityCode?: string) {
    const token = await this.getToken();
    const response = await axios.get(`${this.API_URL}/deliverypoints`, {
      headers: { Authorization: `Bearer ${token}` },
      params: { city_code: Number(cityCode) },
    });

    return response.data;
  }

  async calculate(dto: CalculateDto) {
    const token = await this.getToken();
    const tariff = dto.method === 'PICKUP_POINT' ? 136 : 137;

    let totalWeight = 0;
    let totalVolume = 0;

    dto.products.forEach((p) => {
      const qty = p.quantity || 1;
      totalWeight += p.product.weight * qty;
      totalVolume +=
        p.product.length * p.product.width * p.product.height * qty;
    });

    const side = Math.round(Math.pow(totalVolume, 1 / 3));

    const packages = [
      {
        weight: totalWeight,
        length: side,
        width: side,
        height: side,
      },
    ];

    const body: any = {
      tariff_code: tariff,
      from_location: {
        code: 44,
        city: 'Москва',
      },
      to_location: {
        code: dto.toCode,
        city: dto.toCity,
      },
      packages: packages,
    };

    if (dto.method === 'COURIER') {
      body.to_location.address = dto.address;
    }

    const response = await axios.post(
      `${this.API_URL}/calculator/tariff`,
      body,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    return response.data;
  }

  async create(order: any) {
    const token = await this.getToken();
    const tariff = order.delivery.method === 'PICKUP_POINT' ? 136 : 137;

    const body: any = {
      tariff_code: tariff,
      comment: `Заказ: ${order.id}`,
      shipment_point: 'MSK26',
      recipient: {
        name: order.customerName,
        email: order.customerEmail,
        phones: [
          {
            number: order.customerPhone,
          },
        ],
      },
    };

    let totalWeight = 0;
    let totalVolume = 0;

    order.items.forEach((p) => {
      const qty = p.quantity || 1;
      totalWeight += p.product.weight * qty;
      totalVolume +=
        p.product.length * p.product.width * p.product.height * qty;
    });

    const side = Math.round(Math.pow(totalVolume, 1 / 3));

    const items = order.items.map((item) => ({
      name: item.product.name,
      ware_key: item.id,
      payment: {
        value: 0,
        vat_sum: 0,
        vat_rate: 0,
      },
      weight: item.product.weight,
      amount: item.quantity,
      cost: item.price / 100,
    }));

    const packages = [
      {
        number: order.id,
        weight: totalWeight,
        length: side,
        width: side,
        height: side,
        items,
      },
    ];

    if (order.delivery.method === 'PICKUP_POINT') {
      body['delivery_point'] = order.delivery.pickupPointCode;
    } else if (order.delivery.method === 'COURIER') {
      body['to_location'] = {
        code: Number(order.delivery.cityCode),
        address: order.delivery.courierAddres,
      };
    }

    body['packages'] = packages;

    await axios.post(`${this.API_URL}/orders`, body, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}
