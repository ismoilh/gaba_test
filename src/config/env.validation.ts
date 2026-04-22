import * as Joi from 'joi';

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().port().default(3000),
  DATABASE_URL: Joi.string().required(),
  CORS_ORIGIN: Joi.string().optional(),
  THROTTLE_TTL_MS: Joi.number().integer().positive().default(60_000),
  THROTTLE_LIMIT: Joi.number().integer().positive().default(120),
  THROTTLE_ACTIVATE_TTL_MS: Joi.number().integer().positive().default(60_000),
  THROTTLE_ACTIVATE_LIMIT: Joi.number().integer().positive().default(20),
  CACHE_TTL_PROMO_SECONDS: Joi.number().integer().min(1).max(3600).default(30),
}).unknown(true);
