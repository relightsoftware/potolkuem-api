import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PushService {
  private readonly logger = new Logger(PushService.name);
  private webpush: any;
  constructor(private prisma: PrismaService) {
    try { this.webpush = require('web-push'); } catch { this.logger.warn('web-push package is not installed'); }
    const pub = process.env.VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
    if (this.webpush && pub && priv) this.webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@potolkuem.pro', pub, priv);
  }
  async subscribe(data: {endpoint:string; keys:{p256dh:string;auth:string}; userAgent?:string}) {
    return this.prisma.pushSubscription.upsert({ where:{endpoint:data.endpoint}, update:{p256dh:data.keys.p256dh,auth:data.keys.auth,userAgent:data.userAgent,isActive:true}, create:{endpoint:data.endpoint,p256dh:data.keys.p256dh,auth:data.keys.auth,userAgent:data.userAgent} });
  }
  async unsubscribe(endpoint:string) { return this.prisma.pushSubscription.updateMany({where:{endpoint},data:{isActive:false}}); }
  async sendToAll(payload:any) {
    if (!this.webpush) return;
    const subs = await this.prisma.pushSubscription.findMany({where:{isActive:true}});
    await Promise.all(subs.map(async s=>{ try { await this.webpush.sendNotification({endpoint:s.endpoint,keys:{p256dh:s.p256dh,auth:s.auth}}, JSON.stringify(payload)); } catch(e:any) { if (e.statusCode===404||e.statusCode===410) await this.prisma.pushSubscription.update({where:{id:s.id},data:{isActive:false}}); } }));
  }
}
