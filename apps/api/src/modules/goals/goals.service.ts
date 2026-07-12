import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGoalDto } from './dto/create-goal.dto';

@Injectable()
export class GoalsService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.goal.findMany({
      where: { userId, isArchived: false },
      include: { contributions: { orderBy: { date: 'desc' }, take: 5 } },
      orderBy: [{ isAchieved: 'asc' }, { priority: 'desc' }, { createdAt: 'asc' }],
    });
  }

  async create(userId: string, dto: CreateGoalDto) {
    return this.prisma.goal.create({ data: { userId, ...dto } });
  }

  async update(userId: string, id: string, dto: Partial<CreateGoalDto>) {
    await this.ensureOwner(userId, id);
    return this.prisma.goal.update({ where: { id }, data: dto });
  }

  async contribute(userId: string, goalId: string, amount: number, note?: string) {
    const goal = await this.ensureOwner(userId, goalId);
    const newAmount = Number(goal.currentAmount) + amount;
    const isAchieved = newAmount >= Number(goal.targetAmount);

    const [contribution] = await this.prisma.$transaction([
      this.prisma.goalContribution.create({
        data: { goalId, amount, date: new Date(), note },
      }),
      this.prisma.goal.update({
        where: { id: goalId },
        data: {
          currentAmount: newAmount,
          isAchieved,
          achievedAt: isAchieved && !goal.isAchieved ? new Date() : undefined,
        },
      }),
    ]);
    return { contribution, isAchieved };
  }

  async remove(userId: string, id: string) {
    await this.ensureOwner(userId, id);
    await this.prisma.goal.update({ where: { id }, data: { isArchived: true } });
  }

  private async ensureOwner(userId: string, id: string) {
    const goal = await this.prisma.goal.findFirst({ where: { id, userId } });
    if (!goal) throw new NotFoundException('目标不存在');
    return goal;
  }
}
