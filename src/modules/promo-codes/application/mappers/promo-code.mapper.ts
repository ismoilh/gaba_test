import type { PromoCode } from '@prisma/client';
import type { ActivationView, PromoCodeView } from '../../contracts/read-models';

type PromoRowBase = Pick<
  PromoCode,
  'id' | 'code' | 'discountPercent' | 'activationLimit' | 'expiresAt' | 'createdAt' | 'updatedAt'
>;

export function mapPromoRowToView(row: PromoRowBase, activationCount: number): PromoCodeView {
  return {
    id: row.id,
    code: row.code,
    discountPercent: row.discountPercent,
    activationLimit: row.activationLimit,
    expiresAt: row.expiresAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    activationCount,
  };
}

export function mapActivationToView(activation: {
  id: string;
  promoCodeId: string;
  email: string;
  createdAt: Date;
}): ActivationView {
  return {
    id: activation.id,
    promoCodeId: activation.promoCodeId,
    email: activation.email,
    createdAt: activation.createdAt,
  };
}
