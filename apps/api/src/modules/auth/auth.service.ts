import {
  Injectable, UnauthorizedException, ConflictException, BadRequestException
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('该邮箱已注册');

    const hashed = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashed,
        name: dto.name,
        settings: { create: { aiProvider: 'zhipu', aiModel: 'glm-4-flash' } },
        wealthLevel: { create: {} },
      },
    });

    // Create default ledger
    await this.prisma.ledger.create({
      data: { userId: user.id, name: '日常账本', isDefault: true, icon: '📒', color: '#6366f1' },
    });

    // Create default account
    await this.prisma.account.create({
      data: { userId: user.id, name: '现金', type: 'CASH', isDefault: true, icon: '💵', color: '#22c55e' },
    });

    // Seed default categories
    await this.seedDefaultCategories(user.id);

    return this.generateTokens(user.id, user.email);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('邮箱或密码错误');

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) throw new UnauthorizedException('邮箱或密码错误');

    // Update login streak
    await this.updateLoginStreak(user.id);

    return this.generateTokens(user.id, user.email);
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwt.verify(refreshToken, {
        secret: this.config.get('JWT_SECRET') + '_refresh',
      });
      return this.generateTokens(payload.sub, payload.email);
    } catch {
      throw new UnauthorizedException('刷新Token无效');
    }
  }

  async getProfile(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true, email: true, name: true, avatar: true, createdAt: true,
        settings: true, wealthLevel: true,
      },
    });
  }

  async validateUser(userId: string) {
    return this.prisma.user.findUnique({ where: { id: userId } });
  }

  private generateTokens(userId: string, email: string) {
    const payload = { sub: userId, email };
    return {
      accessToken: this.jwt.sign(payload, {
        secret: this.config.get('JWT_SECRET'),
        expiresIn: this.config.get('JWT_EXPIRES_IN', '7d'),
      }),
      refreshToken: this.jwt.sign(payload, {
        secret: this.config.get('JWT_SECRET') + '_refresh',
        expiresIn: this.config.get('JWT_REFRESH_EXPIRES_IN', '30d'),
      }),
    };
  }

  private async updateLoginStreak(userId: string) {
    const wl = await this.prisma.wealthLevel.findUnique({ where: { userId } });
    if (!wl) return;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const lastLogin = wl.lastLoginDate ? new Date(wl.lastLoginDate) : null;
    lastLogin?.setHours(0, 0, 0, 0);

    let newStreak = wl.loginStreak;
    if (!lastLogin || lastLogin < yesterday) newStreak = 1;
    else if (lastLogin.getTime() === yesterday.getTime()) newStreak += 1;

    await this.prisma.wealthLevel.update({
      where: { userId },
      data: { loginStreak: newStreak, lastLoginDate: new Date() },
    });
  }

  private async seedDefaultCategories(userId: string) {
    const defaults = [
      // Expenses
      { name: '餐饮', icon: '🍜', color: '#f97316', type: 'EXPENSE' as const, children: ['早餐', '午餐', '晚餐', '外卖', '咖啡奶茶', '聚餐'] },
      { name: '购物', icon: '🛍️', color: '#ec4899', type: 'EXPENSE' as const, children: ['日用品', '服装鞋包', '数码产品', '家居用品', '美妆护肤'] },
      { name: '交通', icon: '🚇', color: '#3b82f6', type: 'EXPENSE' as const, children: ['公共交通', '打车', '加油', '停车', '高铁机票'] },
      { name: '娱乐', icon: '🎮', color: '#8b5cf6', type: 'EXPENSE' as const, children: ['视频会员', '游戏', '电影', '旅行', '健身'] },
      { name: '居住', icon: '🏠', color: '#14b8a6', type: 'EXPENSE' as const, children: ['房租', '水电燃气', '物业', '宽带', '维修'] },
      { name: '医疗健康', icon: '💊', color: '#ef4444', type: 'EXPENSE' as const, children: ['就医', '药品', '体检', '保险'] },
      { name: '教育', icon: '📚', color: '#06b6d4', type: 'EXPENSE' as const, children: ['课程培训', '书籍', '学费'] },
      { name: '人情往来', icon: '🎁', color: '#f59e0b', type: 'EXPENSE' as const, children: ['红包', '礼物', '请客'] },
      { name: '金融', icon: '💳', color: '#64748b', type: 'EXPENSE' as const, children: ['信用卡还款', '贷款还款', '手续费'] },
      { name: '其他支出', icon: '📦', color: '#94a3b8', type: 'EXPENSE' as const, children: [] },
      // Income
      { name: '工资', icon: '💰', color: '#22c55e', type: 'INCOME' as const, children: ['基本工资', '奖金', '年终奖'] },
      { name: '副业收入', icon: '💼', color: '#10b981', type: 'INCOME' as const, children: ['兼职', '自媒体', '接单'] },
      { name: '投资收益', icon: '📈', color: '#06b6d4', type: 'INCOME' as const, children: ['股票', '基金', '利息', '分红'] },
      { name: '其他收入', icon: '🎯', color: '#84cc16', type: 'INCOME' as const, children: ['转账', '报销', '奖励'] },
    ];

    for (const cat of defaults) {
      const parent = await this.prisma.category.create({
        data: { userId, name: cat.name, icon: cat.icon, color: cat.color, type: cat.type, isSystem: false },
      });
      for (const childName of cat.children) {
        await this.prisma.category.create({
          data: { userId, name: childName, type: cat.type, parentId: parent.id, color: cat.color },
        });
      }
    }
  }
}
