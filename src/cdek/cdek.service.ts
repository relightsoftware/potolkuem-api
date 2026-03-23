import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class CdekService {
  private accessToken: string = null;
  private expiresAt: number = 0;

  private readonly API_URL: string;
  private readonly CLIENT_ID: string;
  private readonly CLIENT_SECRET: string;

  constructor(private readonly configService: ConfigService) {
    this.API_URL = configService.getOrThrow<string>('CDEK_API_URL');
    this.CLIENT_ID = configService.getOrThrow<string>('CDEK_CLIENT_ID');
    this.CLIENT_SECRET = configService.getOrThrow<string>('CDEK_CLIENT_SECRET');
  }

  async getToken(): Promise<string> {
    if (this.accessToken && Date.now() < this.expiresAt - 60000) {
      return this.accessToken;
    }

    try {
      const params = new URLSearchParams();
      params.append('grant_type', 'client_credentials');
      params.append('client_id', this.CLIENT_ID);
      params.append('client_secret', this.CLIENT_SECRET);

      const response = await axios.post(`${this.API_URL}/oauth/token`, params, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });

      this.accessToken = response.data.access_token;
      this.expiresAt = Date.now() + response.data.expires_in * 1000;

      return this.accessToken;
    } catch (error) {
      console.log(error);
      throw new HttpException('CDEK Auth field', HttpStatus.UNAUTHORIZED);
    }
  }

  async getCities(name: string) {
    const token = await this.getToken();
    const response = await axios.get(
      `${this.API_URL}/location/suggest/cities`,
      {
        headers: { Authorization: `Bearer ${token}` },
        params: { name: name, country_code: 'RU' },
      },
    );

    return response.data;
  }

  async getDeliveryPoints(cityCode?: number) {
    const token = await this.getToken();
    const response = await axios.get(`${this.API_URL}/deliverypoints`, {
      headers: { Authorization: `Bearer ${token}` },
      params: { city_code: cityCode },
    });

    return response.data;
  }
}
