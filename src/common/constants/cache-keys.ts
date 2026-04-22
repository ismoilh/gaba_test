/** Cache key namespace for promo read models (version when invalidation strategy changes). */
export const PROMO_CACHE_VERSION = 'v1';

export const promoCodeDetailCacheKey = (id: string) => `promo:${PROMO_CACHE_VERSION}:id:${id}`;
