import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { SkipThrottle, Throttle } from '@nestjs/throttler';
import { PromoCodesService } from '../../application/services/promo-codes.service';
import { ActivatePromoRequestDto } from './dto/requests/activate-promo.request.dto';
import { CreatePromoCodeRequestDto } from './dto/requests/create-promo-code.request.dto';
import { ListPromoCodesQueryDto } from './dto/requests/list-promo-codes.query.dto';
import { UpdatePromoCodeRequestDto } from './dto/requests/update-promo-code.request.dto';
import { ActivationResponseDto } from './dto/responses/activation.response.dto';
import { PaginatedPromoCodesResponseDto } from './dto/responses/paginated-promo-codes.response.dto';
import { PromoCodeResponseDto } from './dto/responses/promo-code.response.dto';
import { PromoCodesPresentationMapper } from './mappers/promo-codes.presentation-mapper';

@ApiTags('promo-codes')
@Controller({ path: 'promo-codes', version: '1' })
export class PromoCodesController {
  constructor(
    private readonly promoCodesService: PromoCodesService,
    private readonly promoCodesPresentationMapper: PromoCodesPresentationMapper,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a promo code' })
  @ApiCreatedResponse({ type: PromoCodeResponseDto })
  async create(@Body() dto: CreatePromoCodeRequestDto) {
    const view = await this.promoCodesService.create(dto);
    return this.promoCodesPresentationMapper.toPromoCodeResponse(view);
  }

  @Get()
  @ApiOperation({ summary: 'List promo codes (paginated)' })
  @ApiOkResponse({ type: PaginatedPromoCodesResponseDto })
  async findAll(@Query() query: ListPromoCodesQueryDto) {
    const page = await this.promoCodesService.findAll(query);
    return this.promoCodesPresentationMapper.toPaginatedResponse(page);
  }

  @Post('actions/activate')
  @SkipThrottle({ default: true })
  @Throttle({ activate: {} })
  @ApiOperation({
    summary: 'Activate a promo code for an email',
    description:
      'One activation per email per code; cannot exceed activation limit; cannot activate expired codes.',
  })
  @ApiOkResponse({
    schema: {
      type: 'object',
      properties: {
        promo: { $ref: '#/components/schemas/PromoCodeResponseDto' },
        activation: { $ref: '#/components/schemas/ActivationResponseDto' },
      },
    },
  })
  async activate(@Body() dto: ActivatePromoRequestDto): Promise<{
    promo: PromoCodeResponseDto;
    activation: ActivationResponseDto;
  }> {
    const result = await this.promoCodesService.activate(dto);
    return this.promoCodesPresentationMapper.toActivateResponse(result);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a promo code by id' })
  @ApiOkResponse({ type: PromoCodeResponseDto })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const view = await this.promoCodesService.findOne(id);
    return this.promoCodesPresentationMapper.toPromoCodeResponse(view);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a promo code' })
  @ApiOkResponse({ type: PromoCodeResponseDto })
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePromoCodeRequestDto) {
    const view = await this.promoCodesService.update(id, dto);
    return this.promoCodesPresentationMapper.toPromoCodeResponse(view);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a promo code' })
  @ApiNoContentResponse()
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.promoCodesService.remove(id);
  }
}
