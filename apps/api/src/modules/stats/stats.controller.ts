import { Controller, Get, Query, Request, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { StatsService } from './stats.service';

@ApiTags('统计分析')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('stats')
export class StatsController {
  constructor(private service: StatsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: '仪表盘总览' })
  getDashboard(@Request() req) {
    return this.service.getDashboard(req.user.id);
  }

  @Get('cashflow')
  @ApiOperation({ summary: '现金流趋势（月度）' })
  getCashflow(@Request() req, @Query('months') months = '12') {
    return this.service.getCashflow(req.user.id, Number(months));
  }

  @Get('categories')
  @ApiOperation({ summary: '分类消费分析' })
  getCategories(@Request() req, @Query('period') period = 'month') {
    return this.service.getCategoryBreakdown(req.user.id, period);
  }

  @Get('net-worth')
  @ApiOperation({ summary: '净资产趋势' })
  getNetWorth(@Request() req, @Query('months') months = '12') {
    return this.service.getNetWorthTrend(req.user.id, Number(months));
  }

  @Get('saving-rate')
  @ApiOperation({ summary: '储蓄率趋势' })
  getSavingRate(@Request() req, @Query('months') months = '6') {
    return this.service.getSavingRateTrend(req.user.id, Number(months));
  }

  @Get('budgets/status')
  @ApiOperation({ summary: '预算执行状态' })
  getBudgetStatus(@Request() req) {
    return this.service.getBudgetStatus(req.user.id);
  }
}
