import { IsNotEmpty, IsString } from 'class-validator';

export class CreateGameRequest {
  @IsNotEmpty()
  @IsString()
  productId: string;

  @IsNotEmpty()
  @IsString()
  preview: string;

  @IsNotEmpty()
  @IsString()
  description: string;

  @IsNotEmpty()
  @IsString()
  primaryColor: string;

  @IsNotEmpty()
  @IsString()
  secondaryColor: string;
}

export class UpdateGameRequest extends CreateGameRequest {}
