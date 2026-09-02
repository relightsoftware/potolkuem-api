import { Body, Controller, Delete, Post, Get } from '@nestjs/common';
import { PushService } from './push.service';
@Controller('push')
export class PushController { constructor(private readonly push: PushService) {}
 @Get('stats') stats(){ return this.push.stats(); }
 @Post('click') click(@Body() body:any){ return this.push.click(body.clickId); }
 @Post('subscribe') subscribe(@Body() body:any){ return this.push.subscribe(body); }
 @Delete('unsubscribe') unsubscribe(@Body() body:{endpoint:string}){ return this.push.unsubscribe(body.endpoint); }
}
