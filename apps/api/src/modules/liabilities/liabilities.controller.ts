import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { LiabilitiesService } from './liabilities.service';

@ApiTags('负债')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('liabilities')
export class LiabilitiesController {
  constructor(private service: LiabilitiesService) {}

  @Get()
  findAll(@Request() req) { return this.service.findAll(req.user.id); }

  @Post()
  create(@Request() req, @Body() body: any) { return this.service.create(req.user.id, body); }

  @Put(':id')
  update(@Request() req, @Param('id') id: string, @Body() body: any) { return this.service.update(req.user.id, id, body); }

  @Post(':id/payment')
  recordPayment(@Request() req, @Param('id') id: string, @Body() body: { amount: number; principal?: number; interest?: number; note?: string }) {
    return this.service.recordPayment(req.user.id, id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Request() req, @Param('id') id: string) { return this.service.remove(req.user.id, id); }
}
