import { Equals, IsBoolean } from 'class-validator';

export class ConsentsDto {
  @Equals(true)
  offer: boolean;

  @Equals(true)
  privacy: boolean;

  @Equals(true)
  personalData: boolean;

  @Equals(true)
  transfer: boolean;

  @IsBoolean()
  marketing: boolean;
}
