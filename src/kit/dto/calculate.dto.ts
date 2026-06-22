import { IsArray, IsInt, IsNotEmpty, IsString } from 'class-validator';

export class CalculateDto {
  @IsNotEmpty()
  @IsString()
  cityDeliveryCode: string;

  @IsNotEmpty()
  @IsInt()
  declaredPrice: number;

  @IsNotEmpty()
  @IsString()
  pickpointAddressCode: string;

  @IsArray()
  products: any[];
}
