import { Type } from 'class-transformer';
import { ConsentsDto } from '../../../common/dto/consents.dto';
import { IsDefined, IsObject, ValidateNested, IsNotEmpty, IsString, IsOptional, Matches, IsDateString } from 'class-validator';

export class CreateTicketRequest {
  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => ConsentsDto)
  consents: ConsentsDto;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @IsDateString({ strict: true })
  visitDate?: string;

  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  email: string;

  @IsNotEmpty()
  @IsString()
  phone: string;

  @IsNotEmpty()
  @IsString()
  eventId: string;
}

export class UpdateTicketRequest extends CreateTicketRequest {}
