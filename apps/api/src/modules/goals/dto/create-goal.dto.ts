import { IsString, IsNumber, IsEnum, IsOptional, IsDateString, IsInt, Min, Max } from 'class-validator';

export class CreateGoalDto {
  @IsString() name: string;
  @IsOptional() @IsString() description?: string;
  @IsNumber() @Min(1) targetAmount: number;
  @IsOptional() @IsNumber() @Min(0) currentAmount?: number;
  @IsOptional() @IsString() currency?: string;
  @IsOptional() @IsDateString() deadline?: string;
  @IsEnum(['EMERGENCY_FUND','TRAVEL','EDUCATION','HOUSE','CAR','RETIREMENT','BUSINESS','WEDDING','HEALTH','FAMILY','INVESTMENT','OTHER'])
  category: string;
  @IsOptional() @IsInt() @Min(1) @Max(10) priority?: number;
  @IsOptional() @IsString() emoji?: string;
  @IsOptional() @IsString() color?: string;
}
