import {
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsDateString,
  IsUUID,
  Length,
  Max,
  MaxLength,
} from 'class-validator';
import { PaymentStatus } from '../entities/payment.entity';

export class CreatePaymentDto {
  @IsEmail()
  email: string;

  @IsUUID()
  @IsOptional()
  subscriptionId?: string;

  @IsNumber()
  @IsPositive()
  amount: number;

  @IsString()
  @Length(3, 3)
  @IsOptional()
  currency?: string;

  @IsEnum(PaymentStatus)
  @IsOptional()
  status?: PaymentStatus;

  @IsString()
  @MaxLength(80)
  @IsOptional()
  provider?: string;

  @IsString()
  @MaxLength(120)
  @IsOptional()
  providerPaymentId?: string;

  @IsDateString()
  @IsOptional()
  paidAt?: string;
}

export class UpdatePaymentStatusDto {
  @IsEnum(PaymentStatus)
  status: PaymentStatus;

  @IsDateString()
  @IsOptional()
  paidAt?: string | null;
}
