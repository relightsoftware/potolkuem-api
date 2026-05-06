import {
  IsDate,
  IsDateString,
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

  @IsNotEmpty()
  @IsInt()
  price: number;

  @IsNotEmpty()
  @IsInt()
  maxTickets: number;

  @IsNotEmpty()
  @IsString()
  gameId: string;

  @IsOptional()
  @IsString()
  hostId?: string;

  @IsNotEmpty()
  @IsString()
  locationId: string;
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
