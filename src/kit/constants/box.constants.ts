// box.constants.ts
export interface BoxType {
  code: 'XS' | 'S' | 'M' | 'L';
  postType: '01' | '02' | '03' | '04';
  maxWeightKg: number;
  maxVolumeL: number; // полезный объём в литрах
  dimensions: { l: number; w: number; h: number }; // в см
}

export const BOX_TYPES: BoxType[] = [
  {
    code: 'XS',
    postType: '01',
    maxWeightKg: 1,
    maxVolumeL: 3,
    dimensions: { l: 30, w: 21, h: 5 },
  },
  {
    code: 'S',
    postType: '02',
    maxWeightKg: 3,
    maxVolumeL: 10,
    dimensions: { l: 28, w: 18, h: 19 },
  },
  {
    code: 'M',
    postType: '03',
    maxWeightKg: 6,
    maxVolumeL: 20,
    dimensions: { l: 37, w: 28, h: 19 },
  },
  {
    code: 'L',
    postType: '04',
    maxWeightKg: 12,
    maxVolumeL: 40,
    dimensions: { l: 37, w: 28, h: 38 },
  },
];
