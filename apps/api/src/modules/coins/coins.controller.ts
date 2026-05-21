import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@edupulse/shared';
import { CoinsService } from './coins.service';
import { GiveCoinsDto, AdjustCoinsDto } from './dto/coins.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, type JwtPayload } from '../../common/decorators/current-user.decorator';

@ApiTags('coins')
@ApiBearerAuth()
@Controller('coins')
export class CoinsController {
  constructor(private readonly svc: CoinsService) {}

  @Post('give')
  @Roles(Role.TEACHER, Role.CENTER_ADMIN)
  @ApiOperation({ summary: "Coin berish (bir yoki bir nechta o'quvchiga)" })
  give(@Body() dto: GiveCoinsDto, @CurrentUser() user: JwtPayload) {
    return this.svc.give(user.centerId ?? '', user.sub, user.role, dto);
  }

  @Post('adjust')
  @Roles(Role.CENTER_ADMIN)
  @ApiOperation({ summary: 'Admin tomonidan coin tuzatish (+/-)' })
  adjust(@Body() dto: AdjustCoinsDto, @CurrentUser() user: JwtPayload) {
    return this.svc.adjust(user.centerId ?? '', dto);
  }

  @Get('transactions')
  @Roles(Role.CENTER_ADMIN)
  @ApiOperation({ summary: 'Markaz bo\'yicha tranzaksiyalar' })
  list(
    @CurrentUser() user: JwtPayload,
    @Query('limit') limit = '100',
    @Query('studentId') studentId?: string,
    @Query('type') type?: string,
  ) {
    return this.svc.listTransactions(user.centerId ?? '', { limit: Number(limit), studentId, type });
  }

  @Get('stats')
  @Roles(Role.CENTER_ADMIN)
  @ApiOperation({ summary: 'Markaz coin statistikasi' })
  stats(@CurrentUser() user: JwtPayload) {
    return this.svc.statsForCenter(user.centerId ?? '');
  }

  @Get('my/transactions')
  @Roles(Role.STUDENT, Role.PARENT)
  @ApiOperation({ summary: 'O\'z (yoki farzand) tranzaksiyalari' })
  my(@CurrentUser() user: JwtPayload) {
    return this.svc.myTransactions(user.sub);
  }
}
