import { IsNotEmpty, IsString } from 'class-validator';

export class CreateLocationRequest {
  @IsNotEmpty()
  @IsString()
  address: string;
}

export class UpdateLocationRequest extends CreateLocationRequest {}
