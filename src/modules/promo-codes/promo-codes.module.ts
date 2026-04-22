import { Module } from '@nestjs/common';
import { PromoCodesService } from './application/services/promo-codes.service';
import { PromoCodesPresentationMapper } from './presentation/http/mappers/promo-codes.presentation-mapper';
import { PromoCodesController } from './presentation/http/promo-codes.controller';

@Module({
  controllers: [PromoCodesController],
  providers: [PromoCodesService, PromoCodesPresentationMapper],
})
export class PromoCodesModule {}
