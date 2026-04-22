import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, Length } from 'class-validator';
import type { ActivatePromoPayload } from '../../../../contracts/payloads';

export class ActivatePromoRequestDto implements ActivatePromoPayload {
  @ApiProperty({ example: 'SUMMER2026' })
  @Transform(({ value }) => String(value ?? '').trim().toUpperCase())
  @IsString()
  @Length(3, 64)
  code!: string;

  @ApiProperty({ example: 'user@example.com' })
  @Transform(({ value }) => String(value ?? '').trim().toLowerCase())
  @IsEmail()
  email!: string;
}
