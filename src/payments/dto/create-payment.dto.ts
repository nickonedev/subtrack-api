import { IsDateString, IsNumber, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePaymentDto {
  @ApiProperty({
    description: 'The UUID of the subscription',
    example: 'uuid-123',
  })
  @IsString()
  subscriptionId!: string;

  @ApiProperty({ description: 'The amount paid', example: 12.99 })
  @IsNumber()
  amount!: number;

  @ApiProperty({
    description: 'The date the payment was made',
    example: '2024-04-23',
  })
  @IsDateString()
  paymentDate!: string;
}
