import {
  IsDateString,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateEventRequest {
  @IsNotEmpty()
  @IsDateString()
  startDate: Date;

  @IsNotEmpty()
  @IsDateString()
  endDate: Date;

  @IsOptional()
  @IsBoolean()
  isMonthly?: boolean;

  @IsOptional()
  @IsInt()
  price?: number | null;

  @IsOptional()
  @IsInt()
  maxTickets?: number | null;

  @IsNotEmpty()
  @IsString()
  gameId: string;

  @IsOptional()
  @IsString()
  hostId?: string;

  @IsNotEmpty()
  @IsString()
  locationId: string;

  @IsOptional()
  @IsString()
  eventImage?: string;
}

export class UpdateEventRequest extends CreateEventRequest {}

export class OrderTicketRequst {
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
