import {
  Controller, Get, Post, Put, Delete, Body, Param, Query,
  UseGuards, Request, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { QueryTransactionDto } from './dto/query-transaction.dto';

@ApiTags('交易')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('transactions')
export class TransactionsController {
  constructor(private service: TransactionsService) {}

  @Get()
  @ApiOperation({ summary: '获取交易列表' })
  findAll(@Request() req, @Query() query: QueryTransactionDto) {
    return this.service.findAll(req.user.id, query);
  }

  @Get('stats')
  @ApiOperation({ summary: '交易统计' })
  getStats(@Request() req, @Query('period') period: string) {
    return this.service.getStats(req.user.id, period);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单条交易' })
  findOne(@Request() req, @Param('id') id: string) {
    return this.service.findOne(req.user.id, id);
  }

  @Post()
  @ApiOperation({ summary: '新增交易' })
  create(@Request() req, @Body() dto: CreateTransactionDto) {
    return this.service.create(req.user.id, dto);
  }

  @Post('bulk')
  @ApiOperation({ summary: '批量导入交易' })
  bulkCreate(@Request() req, @Body() dto: { transactions: CreateTransactionDto[] }) {
    return this.service.bulkCreate(req.user.id, dto.transactions);
  }

  @Post('ocr')
  @ApiOperation({ summary: 'OCR识别小票' })
  ocrReceipt(@Request() req, @Body('imageUrl') imageUrl: string) {
    return this.service.ocrReceipt(req.user.id, imageUrl);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新交易' })
  update(@Request() req, @Param('id') id: string, @Body() dto: UpdateTransactionDto) {
    return this.service.update(req.user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除交易' })
  remove(@Request() req, @Param('id') id: string) {
    return this.service.remove(req.user.id, id);
  }
}
