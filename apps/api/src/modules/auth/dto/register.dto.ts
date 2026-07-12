import { IsEmail, IsString, MinLength, MaxLength, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  email: string;

  @ApiProperty({ example: 'Password123!' })
  @IsString()
  @MinLength(8, { message: '密码至少8位' })
  @MaxLength(64)
  password: string;

  @ApiProperty({ example: '张三', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  name?: string;
}
