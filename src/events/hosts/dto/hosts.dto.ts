import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateHostRequest {
  @IsOptional()
  @IsString()
  avatar?: string;

  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateHostRequest extends CreateHostRequest {}
