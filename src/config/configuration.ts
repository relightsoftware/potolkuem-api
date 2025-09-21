import { AppConfig } from './config.interface';

export const configuration = (): AppConfig => ({
  port: parseInt(process.env.PORT, 10) || 3000,
  database: {
    url: process.env.DATABASE_URL,
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: '24h',
  },
  s3: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
    endpoint: process.env.S3_ENDPOINT || 'https://hb.ru-msk.vkcloud-storage.ru',
    region: process.env.S3_REGION || 'ru-msk',
    bucket: process.env.S3_BUCKET,
  },
});

export default configuration;
