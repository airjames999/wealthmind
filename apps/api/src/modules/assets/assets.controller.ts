import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AssetsService } from './assets.service';

@ApiTags('资产')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('assets')
export class AssetsController {
  constructor(private service: AssetsService) {}

  @Get()
  findAll(@Request() req) { return this.service.findAll(req.user.id); }

  @Post()
  create(@Request() req, @Body() body: any) { return this.service.create(req.user.id, body); }

  @Put(':id')
  update(@Request() req, @Param('id') id: string, @Body() body: any) { return this.service.update(req.user.id, id, body); }

  @Put(':id/value')
  updateValue(@Request() req, @Param('id') id: string, @Body() body: { value: number; note?: string }) {
    return this.service.updateValue(req.user.id, id, body.value, body.note);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Request() req, @Param('id') id: string) { return this.service.remove(req.user.id, id); }
}
