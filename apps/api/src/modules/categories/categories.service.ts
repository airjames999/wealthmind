import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string, type?: string) {
    const where: any = {
      OR: [{ userId }, { userId: null, isSystem: true }],
    };
    if (type) where.type = type;

    return this.prisma.category.findMany({
      where,
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: { children: { orderBy: { sortOrder: 'asc' } } },
    });
  }

  async create(userId: string, data: any) {
    return this.prisma.category.create({ data: { userId, ...data } });
  }

  async update(userId: string, id: string, data: any) {
    const cat = await this.prisma.category.findFirst({ where: { id, userId } });
    if (!cat) throw new NotFoundException('分类不存在');
    return this.prisma.category.update({ where: { id }, data });
  }

  async remove(userId: string, id: string) {
    const cat = await this.prisma.category.findFirst({ where: { id, userId } });
    if (!cat) throw new NotFoundException('分类不存在');
    await this.prisma.category.delete({ where: { id } });
  }
}
