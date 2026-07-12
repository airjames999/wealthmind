import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AccountsService } from './accounts.service';

@ApiTags('账户')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('accounts')
export class AccountsController {
  constructor(private service: AccountsService) {}

  @Get()
  findAll(@Request() req) { return this.service.findAll(req.user.id); }

  @Post()
  create(@Request() req, @Body() body: any) { return this.service.create(req.user.id, body); }

  @Put(':id')
  update(@Request() req, @Param('id') id: string, @Body() body: any) { return this.service.update(req.user.id, id, body); }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Request() req, @Param('id') id: string) { return this.service.remove(req.user.id, id); }

  @Post(':id/adjust')
  adjustBalance(@Request() req, @Param('id') id: string, @Body() body: { balance: number; note?: string }) {
    return this.service.adjustBalance(req.user.id, id, body.balance);
  }
}
