import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AssetsService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    const assets = await this.prisma.asset.findMany({
      where: { userId },
      include: { history: { orderBy: { date: 'desc' }, take: 6 } },
      orderBy: { value: 'desc' },
    });
    const total = assets.reduce((s, a) => s + a.value, 0);
    return { assets, total };
  }

  async create(userId: string, data: any) {
    const asset = await this.prisma.asset.create({ data: { userId, ...data } });
    await this.prisma.assetHistory.create({ data: { assetId: asset.id, value: asset.value, date: new Date() } });
    return asset;
  }

  async update(userId: string, id: string, data: any) {
    await this.ensureOwner(userId, id);
    return this.prisma.asset.update({ where: { id }, data });
  }

  async updateValue(userId: string, id: string, value: number, note?: string) {
    await this.ensureOwner(userId, id);
    const [asset] = await this.prisma.$transaction([
      this.prisma.asset.update({ where: { id }, data: { value } }),
      this.prisma.assetHistory.create({ data: { assetId: id, value, date: new Date(), note } }),
    ]);
    return asset;
  }

  async remove(userId: string, id: string) {
    await this.ensureOwner(userId, id);
    await this.prisma.asset.delete({ where: { id } });
  }

  private async ensureOwner(userId: string, id: string) {
    const a = await this.prisma.asset.findFirst({ where: { id, userId } });
    if (!a) throw new NotFoundException('资产不存在');
    return a;
  }
}
