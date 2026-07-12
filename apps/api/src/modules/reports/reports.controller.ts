import { Controller, Get, Post, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ReportsService } from './reports.service';

@ApiTags('财务报告')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private service: ReportsService) {}

  @Get('weekly')
  weekly(@Request() req, @Query('date') date?: string) { return this.service.getWeekly(req.user.id, date); }

  @Get('monthly')
  monthly(@Request() req, @Query('month') month?: string) { return this.service.getMonthly(req.user.id, month); }

  @Get('yearly')
  yearly(@Request() req, @Query('year') year?: string) { return this.service.getYearly(req.user.id, year); }

  @Post('generate')
  generate(@Request() req, @Body() body: { type: string; period: string }) {
    return this.service.generate(req.user.id, body.type, body.period);
  }
}
