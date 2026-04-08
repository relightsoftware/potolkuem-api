import { IsNotEmpty, IsString } from 'class-validator';

export class CreateTicketRequest {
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
