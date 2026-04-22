import { PartialType } from '@nestjs/swagger';
import type { UpdatePromoCodePayload } from '../../../../contracts/payloads';
import { CreatePromoCodeRequestDto } from './create-promo-code.request.dto';

export class UpdatePromoCodeRequestDto
  extends PartialType(CreatePromoCodeRequestDto)
  implements UpdatePromoCodePayload {}
