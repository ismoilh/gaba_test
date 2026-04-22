/** HTTP / use-case inputs — transport-agnostic shapes (no Nest / class-validator). */

export type CreatePromoCodePayload = {
  code: string;
  discountPercent: number;
  activationLimit: number;
  expiresAt: string;
};

export type UpdatePromoCodePayload = {
  code?: string;
  discountPercent?: number;
  activationLimit?: number;
  expiresAt?: string;
};

export type ListPromoCodesQuery = {
  page?: number;
  limit?: number;
  includeExpired?: boolean;
};

export type ActivatePromoPayload = {
  code: string;
  email: string;
};
