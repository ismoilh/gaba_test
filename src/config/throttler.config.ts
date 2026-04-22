import { ConfigService } from '@nestjs/config';
import type { ThrottlerModuleOptions } from '@nestjs/throttler';

export function createThrottlerModuleOptions(config: ConfigService): ThrottlerModuleOptions {
  return [
    {
      name: 'default',
      ttl: config.get<number>('THROTTLE_TTL_MS', 60_000),
      limit: config.get<number>('THROTTLE_LIMIT', 120),
    },
    {
      name: 'activate',
      ttl: config.get<number>('THROTTLE_ACTIVATE_TTL_MS', 60_000),
      limit: config.get<number>('THROTTLE_ACTIVATE_LIMIT', 20),
    },
  ];
}
