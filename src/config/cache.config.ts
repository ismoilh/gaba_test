import type { CacheModuleOptions } from '@nestjs/cache-manager';
import { ConfigService } from '@nestjs/config';

export function createCacheModuleOptions(config: ConfigService): CacheModuleOptions {
  const seconds = Math.max(1, config.get<number>('CACHE_TTL_PROMO_SECONDS', 30));
  return { ttl: seconds * 1000 };
}
