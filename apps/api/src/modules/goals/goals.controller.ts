import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GoalsService } from './goals.service';
import { CreateGoalDto } from './dto/create-goal.dto';

@ApiTags('储蓄目标')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('goals')
export class GoalsController {
  constructor(private service: GoalsService) {}

  @Get()
  @ApiOperation({ summary: '获取所有目标' })
  findAll(@Request() req) { return this.service.findAll(req.user.id); }

  @Post()
  @ApiOperation({ summary: '创建目标' })
  create(@Request() req, @Body() dto: CreateGoalDto) { return this.service.create(req.user.id, dto); }

  @Put(':id')
  @ApiOperation({ summary: '更新目标' })
  update(@Request() req, @Param('id') id: string, @Body() dto: Partial<CreateGoalDto>) { return this.service.update(req.user.id, id, dto); }

  @Post(':id/contribute')
  @ApiOperation({ summary: '向目标存入资金' })
  contribute(@Request() req, @Param('id') id: string, @Body() body: { amount: number; note?: string }) {
    return this.service.contribute(req.user.id, id, body.amount, body.note);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Request() req, @Param('id') id: string) { return this.service.remove(req.user.id, id); }
}
