import { Injectable } from '@nestjs/common';
import type {
  ActivatePromoResultView,
  PaginatedPromoCodesView,
  PromoCodeView,
} from '../../../contracts/read-models';
import { ActivationResponseDto } from '../dto/responses/activation.response.dto';
import { PaginatedPromoCodesResponseDto } from '../dto/responses/paginated-promo-codes.response.dto';
import { PromoCodeResponseDto } from '../dto/responses/promo-code.response.dto';

@Injectable()
export class PromoCodesPresentationMapper {
  toPromoCodeResponse(view: PromoCodeView): PromoCodeResponseDto {
    const dto = new PromoCodeResponseDto();
    Object.assign(dto, view);
    return dto;
  }

  toPaginatedResponse(view: PaginatedPromoCodesView): PaginatedPromoCodesResponseDto {
    const dto = new PaginatedPromoCodesResponseDto();
    dto.items = view.items.map((item) => this.toPromoCodeResponse(item));
    dto.total = view.total;
    dto.page = view.page;
    dto.limit = view.limit;
    dto.pageCount = view.pageCount;
    return dto;
  }

  toActivateResponse(view: ActivatePromoResultView): {
    promo: PromoCodeResponseDto;
    activation: ActivationResponseDto;
  } {
    const activation = new ActivationResponseDto();
    Object.assign(activation, view.activation);
    return {
      promo: this.toPromoCodeResponse(view.promo),
      activation,
    };
  }
}
