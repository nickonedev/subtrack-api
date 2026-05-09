import {
  IsString,
  IsNumber,
  IsEnum,
  IsDateString,
  IsOptional,
  IsUUID,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { BillingCycle } from '../enums/billing-cycle.enum';

export class CreateSubscriptionDto {
  @ApiProperty({ description: 'Name of the service', example: 'Netflix' })
  @IsString()
  name!: string;

  @ApiProperty({ description: 'Price of the subscription', example: 12.99 })
  @IsNumber()
  @Min(0)
  price!: number;

  @ApiProperty({
    description: 'ISO Currency code',
    example: 'USD',
    default: 'USD',
  })
  @IsString()
  @IsOptional()
  currency?: string;

  @ApiProperty({
    description: 'Billing interval',
    enum: BillingCycle,
    default: BillingCycle.MONTHLY,
  })
  @IsEnum(BillingCycle)
  billingCycle!: BillingCycle;

  @ApiProperty({
    description: 'When the subscription started',
    example: '2024-04-08T00:00:00Z',
  })
  @IsDateString()
  startDate!: string;

  @ApiProperty({
    description: 'The UUID of the category',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: false,
  })
  @IsUUID()
  @IsOptional()
  categoryId?: string;
}
