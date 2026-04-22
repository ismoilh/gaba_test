import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { promoCodeDetailCacheKey } from '../../../../common/constants/cache-keys';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import type {
  ActivatePromoPayload,
  CreatePromoCodePayload,
  ListPromoCodesQuery,
  UpdatePromoCodePayload,
} from '../../contracts/payloads';
import type {
  ActivatePromoResultView,
  PaginatedPromoCodesView,
  PromoCodeView,
} from '../../contracts/read-models';
import { mapActivationToView, mapPromoRowToView } from '../mappers/promo-code.mapper';

@Injectable()
export class PromoCodesService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  async create(dto: CreatePromoCodePayload): Promise<PromoCodeView> {
    const expiresAt = new Date(dto.expiresAt);
    if (Number.isNaN(expiresAt.getTime())) {
      throw new BadRequestException('expiresAt must be a valid ISO-8601 date');
    }
    if (expiresAt.getTime() <= Date.now()) {
      throw new BadRequestException('expiresAt must be in the future');
    }

    try {
      const created = await this.prisma.promoCode.create({
        data: {
          code: dto.code,
          discountPercent: dto.discountPercent,
          activationLimit: dto.activationLimit,
          expiresAt,
        },
      });
      return mapPromoRowToView(created, 0);
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('Promo code with this value already exists');
      }
      throw e;
    }
  }

  async findAll(query: ListPromoCodesQuery): Promise<PaginatedPromoCodesView> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const includeExpired = query.includeExpired ?? false;

    const where: Prisma.PromoCodeWhereInput = includeExpired
      ? {}
      : { expiresAt: { gt: new Date() } };

    const [total, rows] = await this.prisma.$transaction([
      this.prisma.promoCode.count({ where }),
      this.prisma.promoCode.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { _count: { select: { activations: true } } },
      }),
    ]);

    return {
      items: rows.map((r) => mapPromoRowToView(r, r._count.activations)),
      total,
      page,
      limit,
      pageCount: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async findOne(id: string): Promise<PromoCodeView> {
    const key = promoCodeDetailCacheKey(id);
    const hit = await this.cache.get<PromoCodeView>(key);
    if (hit) return hit;

    const row = await this.prisma.promoCode.findUnique({
      where: { id },
      include: { _count: { select: { activations: true } } },
    });
    if (!row) throw new NotFoundException('Promo code not found');

    const view = mapPromoRowToView(row, row._count.activations);
    await this.cache.set(key, view);
    return view;
  }

  async update(id: string, dto: UpdatePromoCodePayload): Promise<PromoCodeView> {
    const expiresAt = dto.expiresAt !== undefined ? new Date(dto.expiresAt) : undefined;
    if (expiresAt !== undefined && Number.isNaN(expiresAt.getTime())) {
      throw new BadRequestException('expiresAt must be a valid ISO-8601 date');
    }
    if (expiresAt !== undefined && expiresAt.getTime() <= Date.now()) {
      throw new BadRequestException('expiresAt must be in the future');
    }

    try {
      if (dto.activationLimit !== undefined) {
        const current = await this.prisma.promoCode.findUnique({
          where: { id },
          include: { _count: { select: { activations: true } } },
        });
        if (!current) throw new NotFoundException('Promo code not found');
        if (dto.activationLimit < current._count.activations) {
          throw new BadRequestException(
            `activationLimit cannot be lower than current activations (${current._count.activations})`,
          );
        }
      }

      const row = await this.prisma.promoCode.update({
        where: { id },
        data: {
          ...(dto.code !== undefined && { code: dto.code }),
          ...(dto.discountPercent !== undefined && { discountPercent: dto.discountPercent }),
          ...(dto.activationLimit !== undefined && { activationLimit: dto.activationLimit }),
          ...(expiresAt !== undefined && { expiresAt }),
        },
        include: { _count: { select: { activations: true } } },
      });
      await this.cache.del(promoCodeDetailCacheKey(id));
      return mapPromoRowToView(row, row._count.activations);
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2025') throw new NotFoundException('Promo code not found');
        if (e.code === 'P2002') throw new ConflictException('Promo code with this value already exists');
      }
      throw e;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.prisma.promoCode.delete({ where: { id } });
      await this.cache.del(promoCodeDetailCacheKey(id));
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2025') {
        throw new NotFoundException('Promo code not found');
      }
      throw e;
    }
  }

  async activate(dto: ActivatePromoPayload): Promise<ActivatePromoResultView> {
    const email = dto.email.trim().toLowerCase();

    const result = await this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<Array<{ id: string }>>(
        Prisma.sql`SELECT id FROM promo_codes WHERE code = ${dto.code} FOR UPDATE`,
      );
      const promoId = locked[0]?.id;
      if (!promoId) throw new NotFoundException('Promo code not found');

      const promo = await tx.promoCode.findUniqueOrThrow({
        where: { id: promoId },
        include: { _count: { select: { activations: true } } },
      });

      if (promo.expiresAt.getTime() <= Date.now()) {
        throw new BadRequestException('This promo code has expired');
      }

      if (promo.activationLimit <= 0) {
        throw new BadRequestException('This promo code cannot be activated');
      }

      if (promo._count.activations >= promo.activationLimit) {
        throw new ConflictException('Activation limit reached for this promo code');
      }

      try {
        const activation = await tx.activation.create({
          data: { promoCodeId: promo.id, email },
        });
        return { promo, activation };
      } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
          throw new ConflictException('This email has already activated this promo code');
        }
        throw e;
      }
    });

    await this.cache.del(promoCodeDetailCacheKey(result.promo.id));

    const activationCount = result.promo._count.activations + 1;
    return {
      promo: mapPromoRowToView(result.promo, activationCount),
      activation: mapActivationToView(result.activation),
    };
  }
}
