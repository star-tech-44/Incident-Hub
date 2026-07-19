import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'ok',
      service: 'incident-hub-api',
      timestamp: new Date().toISOString(),
    };
  }
}
