import { IsBoolean, IsObject, IsOptional, IsString } from 'class-validator';

export class UpdateNotificationDto {
  @IsOptional()
  @IsString()
  theme?: string;

  @IsOptional()
  @IsObject()
  message?: Record<string, any>;

  @IsOptional()
  @IsBoolean()
  isRead?: boolean;
}
