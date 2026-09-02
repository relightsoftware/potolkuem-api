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
  async click(clickId?:string){ if(!clickId) return {ok:true}; const delivery=await this.prisma.pushDelivery.findUnique({where:{clickId}}); if(delivery && !delivery.clickedAt) await this.prisma.pushDelivery.update({where:{id:delivery.id},data:{clickedAt:new Date()}}); return {ok:true}; /* if(endpoint){ const sub=await this.prisma.pushSubscription.findUnique({where:{endpoint}}); if(sub) where.subscriptionId=sub.id; } const delivery=await this.prisma.pushDelivery.findFirst({where,orderBy:{sentAt:'desc'}}); if(delivery) await this.prisma.pushDelivery.update({where:{id:delivery.id},data:{clickedAt:new Date()}}); return {ok:true}; */ }
  async stats(){ const [active,newSubs,sent,success,invalid]=await Promise.all([this.prisma.pushSubscription.count({where:{isActive:true}}),this.prisma.pushSubscription.count({where:{createdAt:{gte:new Date(Date.now()-30*864e5)}}}),this.prisma.pushDelivery.count(),this.prisma.pushDelivery.count({where:{status:'SUCCESS'}}),this.prisma.pushDelivery.count({where:{status:'INVALID'}})]); const clicks=await this.prisma.pushDelivery.count({where:{clickedAt:{not:null}}}); return {activeSubscriptions:active,newSubscriptions:newSubs,sentNotifications:sent,successfulSends:success,invalidSubscriptions:invalid,clicks,ctr:success?clicks/success:0}; }
  async sendToAll(payload:any) {
    if (!this.webpush) { this.logger.error('web-push unavailable'); return; }
    const subs = await this.prisma.pushSubscription.findMany({where:{isActive:true}});
    this.logger.log(`Sending push to ${subs.length} subscriptions`);
    await Promise.all(subs.map(async s=>{ try { await this.webpush.sendNotification({endpoint:s.endpoint,keys:{p256dh:s.p256dh,auth:s.auth}}, JSON.stringify(payload)); await this.prisma.pushDelivery.create({data:{subscriptionId:s.id, articleId:payload.articleId, status:'SUCCESS', clickId: require('crypto').randomUUID()}}); } catch(e:any) { this.logger.error(`Push failed for ${s.endpoint}: ${e?.statusCode || e?.message || e}`); if (e.statusCode===404||e.statusCode===410) await this.prisma.pushSubscription.update({where:{id:s.id},data:{isActive:false}}); } }));
  }
}
