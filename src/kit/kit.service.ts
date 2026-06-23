import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { CalculateDto } from './dto/calculate.dto';
import { BoxPackingService } from './box-packing.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { OrderDeliveryMethod } from '@prisma/client';

@Injectable()
export class KitService {
  private readonly logger = new Logger(KitService.name);
  private readonly API_URL: string;
  private readonly API_KEY: string;
  private readonly PICKUP_CITY_CODE: string;
  private readonly DISPATCH_ADDRESS_CODE: string;
  private readonly SENDER_DEBITOR: string;
  private readonly cacheTtlMs = 10 * 60 * 1000;
  private readonly citiesCache = new Map<
    string,
    { expiresAt: number; data: any[] }
  >();
  private readonly pointsCache = new Map<
    string,
    { expiresAt: number; data: any[] }
  >();
  private readonly tddCityCache = new Map<
    string,
    { expiresAt: number; data: any }
  >();
  private readonly unavailableDeliveryPoints = new Set<string>();
  private profileId: string | null = null;

  constructor(
    private readonly configService: ConfigService,
    private readonly boxPackingService: BoxPackingService,
    private readonly prismaService: PrismaService,
  ) {
    this.API_URL = configService.getOrThrow<string>('KIT_API_URL');
    this.API_KEY = configService.getOrThrow<string>('KIT_API_KEY');
    this.PICKUP_CITY_CODE = configService.get<string>(
      'KIT_PICKUP_CITY_CODE',
      '770000000000',
    );
    this.DISPATCH_ADDRESS_CODE = configService.get<string>(
      'KIT_DISPATCH_ADDRESS_CODE',
      '7702',
    );
    this.SENDER_DEBITOR = configService.get<string>(
      'KIT_SENDER_DEBITOR',
      '0001801943',
    );
  }

  private getHeaders() {
    return { Authorization: `Bearer ${this.API_KEY}` };
  }

  private toRubles(kopecks: number) {
    return Math.max(Math.round((kopecks || 0) / 100), 1);
  }

  private sanitizePhone(value: string) {
    return value.replace(/\D/g, '');
  }

  private splitDeclaredPrice(total: number, count: number) {
    const base = Math.floor(total / count);
    const remainder = total % count;

    return Array.from({ length: count }, (_, index) =>
      Math.max(base + (index < remainder ? 1 : 0), 1),
    );
  }

  private getCalculateResult(data: any, boxCode: string) {
    const entries = this.normalizeList(data);
    const result = entries
      .flatMap((entry) => Object.entries(entry))
      .find(
        ([code, value]: [string, any]) =>
          code === boxCode && value?.currency_code === 'RUB',
      );

    const value = (result?.[1] as any) ?? null;
    if (!value) return null;

    const terminalOnlyExcludedServices = new Set(['S002', 'S011']);
    const excludedCost = Array.isArray(value.detail)
      ? value.detail.reduce(
          (sum: number, service: any) =>
            terminalOnlyExcludedServices.has(String(service?.code))
              ? sum + Number(service?.price || 0)
              : sum,
          0,
        )
      : 0;

    return {
      ...value,
      cost: Math.max(Number(value.cost || 0) - excludedCost, 0),
    };
  }

  private getKitValidationMessage(data: any) {
    const pointErrors = data?.validate?.pickpoint_address_code;
    if (Array.isArray(pointErrors)) return pointErrors.join(', ');
    if (typeof pointErrors === 'string') return pointErrors;
    if (data?.status === 0 && data?.message) return String(data.message);

    return null;
  }

  private async validateDeliveryPoint(
    cityDeliveryCode: string,
    pickpointAddressCode: string,
    declaredPrice: number,
    packing: ReturnType<BoxPackingService['pack']>,
  ) {
    const payload = {
      city_pickup_code: this.PICKUP_CITY_CODE,
      city_delivery_code: cityDeliveryCode,
      dispatch_address_code: this.DISPATCH_ADDRESS_CODE,
      pickpoint_address_code: pickpointAddressCode,
      declared_price: declaredPrice,
      type: '01',
      places: packing.boxes.map(({ box, weightKg, volumeL }) => ({
        count_place: 1,
        weight: +weightKg.toFixed(3),
        volume: Math.max(+(volumeL * 0.001).toFixed(3), 0.001),
        length: box.dimensions.l,
        width: box.dimensions.w,
        height: box.dimensions.h,
        cargo_type: 'Z11',
      })),
      currency_code: ['RUB'],
    };

    try {
      const response = await axios.post(
        `${this.API_URL}/2.0/order/calculate`,
        payload,
        { headers: this.getHeaders() },
      );
      const validationMessage = this.getKitValidationMessage(response.data);

      if (validationMessage) {
        throw new BadRequestException(validationMessage);
      }
    } catch (error) {
      const responseData = axios.isAxiosError(error)
        ? error.response?.data
        : null;
      const validationMessage =
        this.getKitValidationMessage(responseData) ||
        (error instanceof BadRequestException ? error.message : null);

      if (validationMessage) {
        this.unavailableDeliveryPoints.add(String(pickpointAddressCode));
        throw new BadRequestException(
          `Выбранный пункт TK-KIT недоступен для выдачи: ${validationMessage}`,
        );
      }

      this.handleKitError(error);
    }
  }

  private normalizeList(data: any): any[] {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.result)) return data.result;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.items)) return data.items;

    return [];
  }

  private handleKitError(error: any): never {
    if (axios.isAxiosError(error)) {
      this.logger.error(
        `TK-KIT request failed: status=${error.response?.status ?? 'no-response'} url=${error.config?.url}`,
        JSON.stringify(error.response?.data ?? error.message),
      );
    }

    if (axios.isAxiosError(error) && error.response?.status === 429) {
      throw new HttpException(
        'TK-KIT временно ограничил количество запросов. Попробуйте еще раз через несколько секунд.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    throw error;
  }

  private getCached<T>(
    cache: Map<string, { expiresAt: number; data: T }>,
    key: string,
  ) {
    const cached = cache.get(key);
    if (!cached || cached.expiresAt < Date.now()) {
      cache.delete(key);
      return null;
    }

    return cached.data;
  }

  private setCached<T>(
    cache: Map<string, { expiresAt: number; data: T }>,
    key: string,
    data: T,
  ) {
    cache.set(key, {
      data,
      expiresAt: Date.now() + this.cacheTtlMs,
    });
  }

  private async getGeographyCityId(tddCityCode: string) {
    try {
      const response = await axios.post(
        `${this.API_URL}/1.0/geography/city/get-list`,
        {
          tdd_city_code: tddCityCode,
        },
        {
          headers: this.getHeaders(),
        },
      );

      const city = this.normalizeList(response.data)[0] ?? null;

      if (!city?.id) {
        throw new BadRequestException('Город TK-KIT не найден');
      }

      return city.id;
    } catch (error) {
      this.handleKitError(error);
    }
  }

  private async getTddCity(tddCityCode: string) {
    const cached = this.getCached(this.tddCityCache, tddCityCode);
    if (cached) return cached;

    try {
      const response = await axios.post(
        `${this.API_URL}/1.1/tdd/city/get-list`,
        {
          code: tddCityCode,
        },
        {
          headers: this.getHeaders(),
        },
      );

      const city = this.normalizeList(response.data)[0] ?? null;

      if (!city?.name) {
        throw new BadRequestException('Город TK-KIT не найден');
      }

      this.setCached(this.tddCityCache, tddCityCode, city);

      return city;
    } catch (error) {
      this.handleKitError(error);
    }
  }

  private async getPointByAddressCode(
    cityCode: string,
    addressCode?: string | null,
  ) {
    if (!addressCode) return null;

    const points = await this.getPoints(cityCode);
    return (
      points.find(
        (point) => String(point.address_code) === String(addressCode),
      ) ?? null
    );
  }

  private async getProfileId() {
    if (this.profileId) return this.profileId;

    const response = await axios.get(`${this.API_URL}/1.0/profile/get-list`, {
      headers: this.getHeaders(),
    });
    const profiles = this.normalizeList(response.data);
    const profile =
      profiles.find(
        (item) => String(item.debitor) === String(this.SENDER_DEBITOR),
      ) ?? profiles[0];

    if (!profile?.id) {
      throw new BadRequestException('Профиль TK-KIT не найден');
    }

    this.profileId = String(profile.id);
    return this.profileId;
  }

  private async getCreatedOrderDetails(saleNumber?: string) {
    if (!saleNumber) return null;

    try {
      const profileId = await this.getProfileId();
      const response = await axios.post(
        `${this.API_URL}/1.0/order/get`,
        {
          sale_number: saleNumber,
          profile_id: profileId,
        },
        {
          headers: this.getHeaders(),
        },
      );

      return response.data?.result ?? response.data ?? null;
    } catch (error) {
      this.logger.warn(
        `TK-KIT order details unavailable: saleNumber=${saleNumber}`,
        axios.isAxiosError(error)
          ? JSON.stringify(error.response?.data ?? error.message)
          : error instanceof Error
            ? error.message
            : String(error),
      );
      return null;
    }
  }

  async getCities(name: string) {
    const query = name?.trim();

    if (!query || query.length < 2) return [];

    const cacheKey = query.toLowerCase();
    const cached = this.getCached(this.citiesCache, cacheKey);
    if (cached) return cached;

    try {
      const response = await axios.post(
        `${this.API_URL}/1.1/tdd/search/by-name`,
        {
          title: query,
        },
        {
          headers: this.getHeaders(),
        },
      );

      const cities = this.normalizeList(response.data).filter(
        (item) => item.type === 'гор.',
      );
      this.setCached(this.citiesCache, cacheKey, cities);

      return cities;
    } catch (error) {
      this.handleKitError(error);
    }
  }

  async getPoints(code: string) {
    const cached = this.getCached(this.pointsCache, code);
    if (cached) {
      return cached.filter(
        (point) =>
          !this.unavailableDeliveryPoints.has(String(point.address_code)),
      );
    }

    const geographyCityId = await this.getGeographyCityId(code);

    try {
      const response = await axios.post(
        `${this.API_URL}/1.1/geography/address/get-list`,
        {
          geography_city_id: geographyCityId,
          withPhone: 1,
          withEmail: 1,
        },
        {
          headers: this.getHeaders(),
        },
      );

      const points = this.normalizeList(response.data);
      this.setCached(this.pointsCache, code, points);

      return points.filter(
        (point) =>
          !this.unavailableDeliveryPoints.has(String(point.address_code)),
      );
    } catch (error) {
      this.handleKitError(error);
    }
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

    this.logger.log(
      `TK-KIT calculate packing: ${JSON.stringify({
        products: dto.products.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity || 1,
          dimensionsCm: {
            length: item.product.length,
            width: item.product.width,
            height: item.product.height,
          },
          weightGrams: item.product.weight,
        })),
        boxes: packing.boxes.map(({ box, weightKg, volumeL }) => ({
          code: box.code,
          postType: box.postType,
          weightKg,
          volumeL,
        })),
      })}`,
    );

    const declaredPrice = this.toRubles(dto.declaredPrice);
    const declaredPrices = this.splitDeclaredPrice(
      declaredPrice,
      packing.boxes.length,
    );

    try {
      await this.validateDeliveryPoint(
        dto.cityDeliveryCode,
        dto.pickpointAddressCode,
        declaredPrice,
        packing,
      );

      const parcels = await Promise.all(
        packing.boxes.map(async ({ box }, index) => {
          const payload = {
            city_pickup_code: this.PICKUP_CITY_CODE,
            city_delivery_code: dto.cityDeliveryCode,
            dispatch_address_code: this.DISPATCH_ADDRESS_CODE,
            pickpoint_address_code: dto.pickpointAddressCode,
            declared_price: declaredPrices[index],
            post_type: box.postType,
            cargo_type_code: '11',
            currency_code: ['RUB'],
          };

          this.logger.log(
            `TK-KIT parcel calculate payload: ${JSON.stringify({
              ...payload,
              parcelBox: box.code,
              parcelIndex: index + 1,
            })}`,
          );

          const response = await axios.post(
            `${this.API_URL}/1.0/order/calculate-post`,
            payload,
            {
              headers: this.getHeaders(),
            },
          );
          const result = this.getCalculateResult(response.data, box.code);

          if (!result || typeof result.cost !== 'number') {
            throw new BadRequestException(
              `TK-KIT не вернул стоимость посылки ${box.code}`,
            );
          }

          return {
            box: box.code,
            postType: box.postType,
            cost: result.cost,
            time: result.time,
            currencyCode: result.currency_code,
          };
        }),
      );

      const result = {
        cost: parcels.reduce((sum, parcel) => sum + parcel.cost, 0),
        currencyCode: 'RUB',
        parcels,
      };

      this.logger.log(
        `TK-KIT parcel calculate result: ${JSON.stringify(result)}`,
      );

      return result;
    } catch (error) {
      this.handleKitError(error);
    }
  }

  async getAdminOrderInfo(orderId: string) {
    const order = await this.prismaService.order.findUnique({
      where: { id: orderId },
      include: {
        delivery: true,
        items: { include: { product: true } },
      },
    });

    if (!order) {
      throw new BadRequestException('Заказ не найден');
    }

    if (!order.delivery || order.delivery.method !== OrderDeliveryMethod.KIT) {
      throw new BadRequestException('Заказ оформлен не через TK-KIT');
    }

    const delivery = order.delivery;
    const saleNumbers = delivery.externalUUID
      ? delivery.externalUUID.split(',').filter(Boolean)
      : [];
    const cargoNumbers = delivery.cargoNumber
      ? delivery.cargoNumber.split(',').filter(Boolean)
      : [];
    const packing = this.boxPackingService.pack(
      order.items.map((item) => ({
        weight: item.product.weight,
        length: item.product.length,
        width: item.product.width,
        height: item.product.height,
        quantity: item.quantity,
      })),
    );
    const [
      pickupCity,
      deliveryCity,
      dispatchPoint,
      deliveryPoints,
      createdOrder,
    ] = await Promise.all([
        this.getTddCity(this.PICKUP_CITY_CODE),
        this.getTddCity(String(delivery.cityCode)),
        this.getPointByAddressCode(
          this.PICKUP_CITY_CODE,
          this.DISPATCH_ADDRESS_CODE,
        ),
        this.getPoints(String(delivery.cityCode)),
        this.getCreatedOrderDetails(saleNumbers[0]),
      ]);
    const deliveryPoint =
      deliveryPoints.find(
        (point) =>
          String(point.address_code) === String(delivery.pickupPointCode),
      ) ?? null;
    const expectedParcels = packing.canFit ? packing.boxes.length : 0;
    const creationStatus =
      cargoNumbers.length === 0
        ? 'NOT_CREATED'
        : cargoNumbers.length >= expectedParcels
          ? 'CREATED'
          : 'PARTIAL';

    return {
      method: delivery.method,
      creationStatus,
      expectedParcels,
      createdParcels: cargoNumbers.length,
      saleNumbers,
      cargoNumbers,
      dispatch: {
        cityCode: this.PICKUP_CITY_CODE,
        cityName: pickupCity.name,
        addressCode: this.DISPATCH_ADDRESS_CODE,
        address: createdOrder?.pickup_address || dispatchPoint?.value || null,
      },
      destination: {
        cityCode: String(delivery.cityCode),
        cityName: deliveryCity.name,
        addressCode: delivery.pickupPointCode,
        address:
          createdOrder?.delivery_address || deliveryPoint?.value || null,
      },
      boxes: packing.boxes.map(({ box, weightKg, volumeL }) => ({
        code: box.code,
        postType: box.postType,
        weightKg,
        volumeL,
      })),
      deliveryPoints: deliveryPoints.map((point) => ({
        addressCode: String(point.address_code),
        address: point.value,
      })),
    };
  }

  async retryAdminOrder(orderId: string, pickupPointCode?: string) {
    const order = await this.prismaService.order.findUnique({
      where: { id: orderId },
      include: {
        delivery: true,
        items: { include: { product: true } },
      },
    });

    if (!order?.delivery || order.delivery.method !== OrderDeliveryMethod.KIT) {
      throw new BadRequestException('Заказ оформлен не через TK-KIT');
    }

    const hasCreatedParcels = Boolean(order.delivery.cargoNumber);
    const nextPickupPointCode =
      pickupPointCode || order.delivery.pickupPointCode;

    if (!nextPickupPointCode) {
      throw new BadRequestException('Выберите пункт выдачи TK-KIT');
    }

    if (
      hasCreatedParcels &&
      String(nextPickupPointCode) !== String(order.delivery.pickupPointCode)
    ) {
      throw new BadRequestException(
        'Нельзя изменить ПВЗ после создания хотя бы одной посылки',
      );
    }

    if (!hasCreatedParcels) {
      const packing = this.boxPackingService.pack(
        order.items.map((item) => ({
          weight: item.product.weight,
          length: item.product.length,
          width: item.product.width,
          height: item.product.height,
          quantity: item.quantity,
        })),
      );

      if (!packing.canFit) {
        throw new BadRequestException(
          'Товары заказа не помещаются в коробки TK-KIT',
        );
      }

      const itemsAmount = order.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      );
      await this.validateDeliveryPoint(
        String(order.delivery.cityCode),
        String(nextPickupPointCode),
        this.toRubles(itemsAmount),
        packing,
      );

      await this.prismaService.orderDelivery.update({
        where: { orderId },
        data: {
          pickupPointCode: String(nextPickupPointCode),
          externalUUID: null,
          cargoNumber: null,
        },
      });
    }

    const result = await this.create(orderId);
    return {
      result,
      info: await this.getAdminOrderInfo(orderId),
    };
  }

  async create(orderId: string) {
    this.logger.log(`Start TK-KIT order create: orderId=${orderId}`);

    const order = await this.prismaService.order.findUnique({
      where: {
        id: orderId,
      },
      include: {
        delivery: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      throw new BadRequestException('Заказ не найден');
    }

    const delivery = order.delivery;

    if (!delivery || delivery.method !== OrderDeliveryMethod.KIT) {
      throw new BadRequestException('Для заказа не выбрана доставка TK-KIT');
    }

    if (!delivery.pickupPointCode) {
      throw new BadRequestException('Для заказа не выбран пункт выдачи TK-KIT');
    }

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

    this.logger.log(
      `TK-KIT create packing: ${JSON.stringify({
        orderId: order.id,
        products: order.items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
          dimensionsCm: {
            length: item.product.length,
            width: item.product.width,
            height: item.product.height,
          },
          weightGrams: item.product.weight,
        })),
        boxes: packing.boxes.map(({ box, weightKg, volumeL }) => ({
          code: box.code,
          postType: box.postType,
          weightKg,
          volumeL,
        })),
      })}`,
    );

    const itemsAmount = order.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const declaredPrice = this.toRubles(itemsAmount);

    const receiverCity = await this.getTddCity(String(delivery.cityCode));
    const declaredPrices = this.splitDeclaredPrice(
      declaredPrice,
      packing.boxes.length,
    );
    const existingSaleNumbers = delivery.externalUUID
      ? delivery.externalUUID.split(',').filter(Boolean)
      : [];
    const existingCargoNumbers = delivery.cargoNumber
      ? delivery.cargoNumber.split(',').filter(Boolean)
      : [];
    const createdParcels: any[] = [];

    for (
      let index = existingCargoNumbers.length;
      index < packing.boxes.length;
      index += 1
    ) {
      const { box } = packing.boxes[index];
      const payload = {
        city_pickup_code: this.PICKUP_CITY_CODE,
        city_delivery_code: String(delivery.cityCode),
        dispatch_address_code: this.DISPATCH_ADDRESS_CODE,
        pickpoint_address_code: String(delivery.pickupPointCode),
        declared_price: declaredPrices[index],
        type: 1,
        cargo_type: 'Z11',
        post_type: box.postType,
        customer: { debitor: this.SENDER_DEBITOR },
        sender: { debitor: this.SENDER_DEBITOR },
        receiver: {
          debitor_type: 1,
          country_code: 'RU',
          real_country: 'RU',
          real_city: receiverCity.name,
          real_street: receiverCity.name,
          real_house: 1,
          real_contact_name: order.customerName,
          real_contact_phone: Number(this.sanitizePhone(order.customerPhone)),
        },
      };

      this.logger.log(
        `TK-KIT create parcel payload: ${JSON.stringify({
          orderId: order.id,
          orderNumber: order.orderNumber,
          parcelIndex: index + 1,
          parcelsCount: packing.boxes.length,
          parcelBox: box.code,
          ...payload,
        })}`,
      );

      let response;
      try {
        response = await axios.post(
          `${this.API_URL}/1.1/order/create-post`,
          payload,
          { headers: this.getHeaders() },
        );
      } catch (error) {
        this.handleKitError(error);
      }

      this.logger.log(
        `TK-KIT create parcel response: orderId=${order.id} parcelIndex=${index + 1} response=${JSON.stringify(response.data)}`,
      );

      if (response.data?.status === 0 || response.data?.validate) {
        const message = response.data?.message
          ? response.data.message
          : JSON.stringify(response.data);
        if (response.data?.validate?.pickpoint_address_code) {
          this.unavailableDeliveryPoints.add(String(delivery.pickupPointCode));
        }
        throw new BadRequestException(
          `TK-KIT не создал посылку ${index + 1}: ${message}`,
        );
      }

      const result = response.data?.result;
      if (!result?.cargo_number) {
        throw new BadRequestException(
          `TK-KIT не вернул номер посылки ${index + 1}`,
        );
      }

      if (result.sale_number) {
        existingSaleNumbers.push(String(result.sale_number));
      }
      existingCargoNumbers.push(String(result.cargo_number));
      await this.prismaService.orderDelivery.update({
        where: { orderId: order.id },
        data: {
          externalUUID: existingSaleNumbers.join(',') || undefined,
          cargoNumber: existingCargoNumbers.join(','),
        },
      });
      createdParcels.push({
        box: box.code,
        postType: box.postType,
        ...result,
      });
    }

    return {
      status: 1,
      parcelsCount: packing.boxes.length,
      saleNumbers: existingSaleNumbers,
      cargoNumbers: existingCargoNumbers,
      createdParcels,
    };
  }
}
