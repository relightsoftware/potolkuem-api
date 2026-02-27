import { IsNotEmpty, IsObject, IsString } from 'class-validator';

export class CreateNotificationDto {
  @IsString({ message: 'Theme is required' })
  theme: string;

  @IsNotEmpty({ message: 'Message is required' })
  @IsObject()
  message: Record<string, any>;
}
