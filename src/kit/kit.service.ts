import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { CalculateDto } from './dto/calculate.dto';
import { BoxPackingService } from './box-packing.service';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class KitService {
  private readonly API_URL: string;
  private readonly API_KEY: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly boxPackingService: BoxPackingService,
    private readonly prismaService: PrismaService,
  ) {
    this.API_URL = configService.getOrThrow<string>('KIT_API_URL');
    this.API_KEY = configService.getOrThrow<string>('KIT_API_KEY');
  }

  async getCities(name: string) {
    const response = await axios.post(
      `${this.API_URL}/1.1/tdd/search/by-name`,
      {
        title: name,
      },
      {
        headers: { Authorization: `Bearer ${this.API_KEY}` },
      },
    );

    return response.data.filter((item) => item.type === 'гор.');
  }

  async getPoints(code: string) {
    const response = await axios.post(
      `${this.API_URL}/1.0/geography/address/get-list`,
      {
        code: code,
      },
      {
        headers: { Authorization: `Bearer ${this.API_KEY}` },
      },
    );

    return response.data;
  }

  async calculate(dto: CalculateDto) {
    const packing = this.boxPackingService.pack(
      dto.products.map((p) => ({
        weight: p.product.weight,
        length: p.product.length,
        width: p.product.width,
        height: p.product.height,
        quantity: p.quantity || 1,
      })),
    );

    if (!packing.canFit) {
      throw new BadRequestException(
        'Один или несколько товаров превышают максимальный размер коробки',
      );
    }

    const declaredPrice = Math.min(dto.declaredPrice, 9999);

    const results = await Promise.all(
      packing.boxes.map(({ box }) =>
        axios
          .post(
            `${this.API_URL}/1.0/order/calculate-post`,
            {
              city_pickup_code: '770000000000',
              city_delivery_code: dto.cityDeliveryCode,
              declared_price: declaredPrice,
              post_type: box.postType,
            },
            { headers: { Authorization: `Bearer ${this.API_KEY}` } },
          )
          .then((r) => r.data as Array<Record<string, { cost: number }>>),
      ),
    );

    // Суммируем cost по каждой валюте across всех коробок
    const totalCostByCode: Record<string, number> = {};

    for (const boxResult of results) {
      for (const entry of boxResult) {
        const boxData = Object.values(entry)[0];
        const { currency_code, cost } = boxData as any;
        totalCostByCode[currency_code] =
          (totalCostByCode[currency_code] ?? 0) + cost;
      }
    }

    return totalCostByCode;
    // Пример: { "RUB": 1260, "KZT": 8568 }
  }

  async create() {
    const order = await this.prismaService.order.findFirst({
      include: {
        delivery: true,
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const delivery = order.delivery;

    const packing = this.boxPackingService.pack(
      order.items.map((item: any) => ({
        weight: item.product.weight,
        length: item.product.length,
        width: item.product.width,
        height: item.product.height,
        quantity: item.quantity,
      })),
    );

    if (!packing.canFit) {
      throw new BadRequestException(
        'Один или несколько товаров превышают максимальный размер коробки',
      );
    }

    const declaredPrice = Math.min(order.totalAmount, 9999);

    // Каждая коробка — отдельный place
    const places = packing.boxes.map(({ box, weightKg, volumeL }) => ({
      count_place: 1,
      weight: +weightKg.toFixed(3),
      volume: Math.max(+(volumeL * 0.001).toFixed(3), 0.001), // литры → м³
      length: box.dimensions.l,
      width: box.dimensions.w,
      height: box.dimensions.h,
      cargo_type: 'Z01',
    }));

    const response = await axios.post(
      `${this.API_URL}/1.4/order/create`,
      {
        city_pickup_code: '770000000000',
        city_delivery_code: '000000000001',
        pickpoint_address_code: '2301',
        declared_price: declaredPrice,
        type: 1,
        places,

        sender: {
          debitor: 9030171023,
        },

        receiver: {
          debitor_type: 1,
          country_code: 'RU',
          real_country: 'RU',
          real_contact_name: order.customerName,
          real_contact_phone: order.customerPhone,
        },
      },
      { headers: { Authorization: `Bearer ${this.API_KEY}` } },
    );

    return response.data;
  }
}
