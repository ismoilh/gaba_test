import { ApiProperty } from '@nestjs/swagger';
import type { PaginatedPromoCodesView } from '../../../../contracts/read-models';
import { PromoCodeResponseDto } from './promo-code.response.dto';

export class PaginatedPromoCodesResponseDto implements PaginatedPromoCodesView {
  @ApiProperty({ type: [PromoCodeResponseDto] })
  items!: PromoCodeResponseDto[];

  @ApiProperty()
  total!: number;

  @ApiProperty()
  page!: number;

  @ApiProperty()
  limit!: number;

  @ApiProperty()
  pageCount!: number;
}
