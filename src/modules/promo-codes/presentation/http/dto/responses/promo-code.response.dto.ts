import { ApiProperty } from '@nestjs/swagger';
import type { PromoCodeView } from '../../../../contracts/read-models';

export class PromoCodeResponseDto implements PromoCodeView {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  code!: string;

  @ApiProperty()
  discountPercent!: number;

  @ApiProperty()
  activationLimit!: number;

  @ApiProperty()
  expiresAt!: Date;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;

  @ApiProperty({ description: 'Current number of successful activations' })
  activationCount!: number;
}
