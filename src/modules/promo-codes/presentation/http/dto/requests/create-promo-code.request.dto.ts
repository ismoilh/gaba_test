import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsInt, IsISO8601, IsString, Length, Max, Min } from 'class-validator';
import type { CreatePromoCodePayload } from '../../../../contracts/payloads';

export class CreatePromoCodeRequestDto implements CreatePromoCodePayload {
  @ApiProperty({ example: 'SUMMER2026', minLength: 3, maxLength: 64 })
  @Transform(({ value }) => String(value ?? '').trim().toUpperCase())
  @IsString()
  @Length(3, 64)
  code!: string;

  @ApiProperty({ example: 15, minimum: 1, maximum: 100 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  discountPercent!: number;

  @ApiProperty({ example: 1000, minimum: 0, description: 'Maximum number of activations (0 = none allowed)' })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  activationLimit!: number;

  @ApiProperty({ example: '2026-12-31T23:59:59.000Z' })
  @IsISO8601({ strict: true })
  expiresAt!: string;
}
