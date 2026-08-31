import { Body, Controller, Delete, Post } from '@nestjs/common';
import { PushService } from './push.service';
@Controller('push')
export class PushController { constructor(private readonly push: PushService) {}
 @Post('subscribe') subscribe(@Body() body:any){ return this.push.subscribe(body); }
 @Delete('unsubscribe') unsubscribe(@Body() body:{endpoint:string}){ return this.push.unsubscribe(body.endpoint); }
}
