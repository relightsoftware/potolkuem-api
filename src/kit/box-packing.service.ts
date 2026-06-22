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
  canFit: boolean;
}

type Dimensions = {
  l: number;
  w: number;
  h: number;
};

type Unit = {
  weightKg: number;
  volumeL: number;
  dimensions: Dimensions;
};

type OpenBox = {
  box: BoxType;
  units: Unit[];
  weightKg: number;
  volumeL: number;
};

@Injectable()
export class BoxPackingService {
  private readonly BOX_DIMENSION_RESERVE_CM = 1;
  private readonly EPSILON = 0.0001;

  pack(products: ProductItem[]): PackingResult {
    const units = products
      .flatMap((product) =>
        Array.from({ length: product.quantity }, () => {
          const dimensions = {
            l: product.length,
            w: product.width,
            h: product.height,
          };

          return {
            weightKg: product.weight / 1000,
            volumeL: dimensions.l * dimensions.w * dimensions.h * 0.001,
            dimensions,
          };
        }),
      )
      .sort(
        (a, b) =>
          b.volumeL - a.volumeL ||
          Math.max(b.dimensions.l, b.dimensions.w, b.dimensions.h) -
            Math.max(a.dimensions.l, a.dimensions.w, a.dimensions.h),
      );

    if (
      units.some(
        (unit) =>
          !BOX_TYPES.some(
            (box) =>
              unit.weightKg <= box.maxWeightKg &&
              this.canPackUnits([unit], box),
          ),
      )
    ) {
      return { boxes: [], totalBoxes: 0, canFit: false };
    }

    const openBoxes: OpenBox[] = [];

    for (const unit of units) {
      const candidates = openBoxes
        .map((openBox) => {
          const unitsWithCurrent = [...openBox.units, unit];
          const weightKg = openBox.weightKg + unit.weightKg;
          const box = BOX_TYPES.find(
            (candidateBox) =>
              weightKg <= candidateBox.maxWeightKg &&
              this.canPackUnits(unitsWithCurrent, candidateBox),
          );

          return box
            ? {
                openBox,
                box,
                units: unitsWithCurrent,
                weightKg,
                volumeL: openBox.volumeL + unit.volumeL,
              }
            : null;
        })
        .filter((candidate) => candidate !== null)
        .sort(
          (a, b) =>
            this.getInternalVolume(a.box) - this.getInternalVolume(b.box) ||
            a.box.maxWeightKg - b.box.maxWeightKg,
        );

      const suitable = candidates[0];

      if (suitable) {
        suitable.openBox.box = suitable.box;
        suitable.openBox.units = suitable.units;
        suitable.openBox.weightKg = suitable.weightKg;
        suitable.openBox.volumeL = suitable.volumeL;
        continue;
      }

      const box = BOX_TYPES.find(
        (candidateBox) =>
          unit.weightKg <= candidateBox.maxWeightKg &&
          this.canPackUnits([unit], candidateBox),
      );

      if (!box) {
        return { boxes: [], totalBoxes: 0, canFit: false };
      }

      openBoxes.push({
        box,
        units: [unit],
        weightKg: unit.weightKg,
        volumeL: unit.volumeL,
      });
    }

    return {
      boxes: openBoxes.map(({ box, weightKg, volumeL }) => ({
        box,
        weightKg,
        volumeL,
      })),
      totalBoxes: openBoxes.length,
      canFit: true,
    };
  }

  private canPackUnits(units: Unit[], box: BoxType) {
    const spaces: Dimensions[] = [this.getInternalDimensions(box)];
    const sortedUnits = [...units].sort((a, b) => b.volumeL - a.volumeL);

    for (const unit of sortedUnits) {
      const placements = spaces
        .flatMap((space, spaceIndex) =>
          this.getOrientations(unit.dimensions)
            .filter((orientation) => this.fits(orientation, space))
            .map((orientation) => ({
              orientation,
              space,
              spaceIndex,
              waste:
                space.l * space.w * space.h -
                orientation.l * orientation.w * orientation.h,
            })),
        )
        .sort(
          (a, b) =>
            a.waste - b.waste ||
            a.space.h - a.orientation.h - (b.space.h - b.orientation.h),
        );

      const placement = placements[0];
      if (!placement) return false;

      spaces.splice(placement.spaceIndex, 1);
      spaces.push(
        ...this.splitSpace(placement.space, placement.orientation).filter(
          (space) =>
            space.l > this.EPSILON &&
            space.w > this.EPSILON &&
            space.h > this.EPSILON,
        ),
      );
    }

    return true;
  }

  private splitSpace(space: Dimensions, item: Dimensions): Dimensions[] {
    return [
      {
        l: space.l - item.l,
        w: space.w,
        h: space.h,
      },
      {
        l: item.l,
        w: space.w - item.w,
        h: space.h,
      },
      {
        l: item.l,
        w: item.w,
        h: space.h - item.h,
      },
    ];
  }

  private getOrientations(dimensions: Dimensions) {
    const { l, w, h } = dimensions;
    const permutations = [
      { l, w, h },
      { l, w: h, h: w },
      { l: w, w: l, h },
      { l: w, w: h, h: l },
      { l: h, w: l, h: w },
      { l: h, w, h: l },
    ];

    return permutations.filter(
      (orientation, index) =>
        permutations.findIndex(
          (candidate) =>
            candidate.l === orientation.l &&
            candidate.w === orientation.w &&
            candidate.h === orientation.h,
        ) === index,
    );
  }

  private fits(item: Dimensions, space: Dimensions) {
    return (
      item.l <= space.l + this.EPSILON &&
      item.w <= space.w + this.EPSILON &&
      item.h <= space.h + this.EPSILON
    );
  }

  private getInternalDimensions(box: BoxType): Dimensions {
    return {
      l: box.dimensions.l - this.BOX_DIMENSION_RESERVE_CM,
      w: box.dimensions.w - this.BOX_DIMENSION_RESERVE_CM,
      h: box.dimensions.h - this.BOX_DIMENSION_RESERVE_CM,
    };
  }

  private getInternalVolume(box: BoxType) {
    const dimensions = this.getInternalDimensions(box);
    return dimensions.l * dimensions.w * dimensions.h;
  }
}
