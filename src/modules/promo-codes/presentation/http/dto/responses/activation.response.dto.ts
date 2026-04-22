import { ApiProperty } from '@nestjs/swagger';
import type { ActivationView } from '../../../../contracts/read-models';

export class ActivationResponseDto implements ActivationView {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  promoCodeId!: string;

  @ApiProperty()
  email!: string;

  @ApiProperty()
  createdAt!: Date;
}
