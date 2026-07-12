import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { BudgetsService } from './budgets.service';

@ApiTags('预算')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('budgets')
export class BudgetsController {
  constructor(private service: BudgetsService) {}

  @Get()
  findAll(@Request() req) { return this.service.findAll(req.user.id); }

  @Post()
  create(@Request() req, @Body() body: any) { return this.service.create(req.user.id, body); }

  @Put(':id')
  update(@Request() req, @Param('id') id: string, @Body() body: any) { return this.service.update(req.user.id, id, body); }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Request() req, @Param('id') id: string) { return this.service.remove(req.user.id, id); }
}
