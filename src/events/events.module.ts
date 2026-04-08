import { Module } from '@nestjs/common';
import { EventsService } from './events.service';
import { EventsController } from './events.controller';
import { GamesModule } from './games/games.module';
import { HostsModule } from './hosts/hosts.module';
import { LocationsModule } from './locations/locations.module';
import { TicketsModule } from './tickets/tickets.module';

@Module({
  controllers: [EventsController],
  providers: [EventsService],
  imports: [GamesModule, HostsModule, LocationsModule, TicketsModule],
})
export class EventsModule {}
