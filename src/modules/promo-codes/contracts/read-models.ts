/** Read-side models returned by application services (before HTTP mapping). */

export type PromoCodeView = {
  id: string;
  code: string;
  discountPercent: number;
  activationLimit: number;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
  activationCount: number;
};

export type ActivationView = {
  id: string;
  promoCodeId: string;
  email: string;
  createdAt: Date;
};

export type PaginatedPromoCodesView = {
  items: PromoCodeView[];
  total: number;
  page: number;
  limit: number;
  pageCount: number;
};

export type ActivatePromoResultView = {
  promo: PromoCodeView;
  activation: ActivationView;
};
