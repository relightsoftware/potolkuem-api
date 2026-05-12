// box-packing.service.ts
import { Injectable } from '@nestjs/common';
import { BOX_TYPES, BoxType } from './constants/box.constants';

export interface ProductItem {
  weight: number; // граммы
  length: number; // мм
  width: number; // мм
  height: number; // мм
  quantity: number;
}

export interface PackingResult {
  boxes: Array<{
    box: BoxType;
    weightKg: number;
    volumeL: number;
  }>;
  totalBoxes: number;
  canFit: boolean; // false если отдельный товар не влезает ни в одну коробку
}

@Injectable()
export class BoxPackingService {
  // Коэффициент упаковки — товары не укладываются идеально
  // Используем 80% полезного объёма
  private readonly PACKING_EFFICIENCY = 0.8;

  /**
   * Раскладывает товары по коробкам жадным алгоритмом.
   * Сортируем коробки от большей к меньшей,
   * для каждого товара пытаемся добавить в существующую коробку,
   * иначе открываем новую.
   */
  pack(products: ProductItem[]): PackingResult {
    // Разворачиваем quantity в отдельные единицы товара
    const units = products.flatMap((p) =>
      Array.from({ length: p.quantity }, () => ({
        weightKg: p.weight / 1000,
        volumeL: (p.length * p.width * p.height) / 1_000_000, // мм³ → л
      })),
    );

    // Проверяем: есть ли товар, который не влезает даже в L
    const largestBox = BOX_TYPES[BOX_TYPES.length - 1]; // L
    const oversized = units.find(
      (u) =>
        u.weightKg > largestBox.maxWeightKg ||
        u.volumeL > largestBox.maxVolumeL * this.PACKING_EFFICIENCY,
    );

    if (oversized) {
      return { boxes: [], totalBoxes: 0, canFit: false };
    }

    // Открытые коробки (текущее заполнение)
    const openBoxes: Array<{
      box: BoxType;
      weightKg: number;
      volumeL: number;
    }> = [];

    for (const unit of units) {
      // Ищем наименьшую подходящую открытую коробку
      const suitable = openBoxes.find(
        (ob) =>
          ob.weightKg + unit.weightKg <= ob.box.maxWeightKg &&
          ob.volumeL + unit.volumeL <=
            ob.box.maxVolumeL * this.PACKING_EFFICIENCY,
      );

      if (suitable) {
        suitable.weightKg += unit.weightKg;
        suitable.volumeL += unit.volumeL;
      } else {
        // Открываем новую — наименьшую коробку, куда влезет товар
        const newBox = this.findSmallestFit(unit.weightKg, unit.volumeL);
        openBoxes.push({
          box: newBox,
          weightKg: unit.weightKg,
          volumeL: unit.volumeL,
        });
      }
    }

    return {
      boxes: openBoxes,
      totalBoxes: openBoxes.length,
      canFit: true,
    };
  }

  private findSmallestFit(weightKg: number, volumeL: number): BoxType {
    return BOX_TYPES.find(
      (b) =>
        b.maxWeightKg >= weightKg &&
        b.maxVolumeL * this.PACKING_EFFICIENCY >= volumeL,
    )!; // oversized уже отсеяли выше
  }
}
