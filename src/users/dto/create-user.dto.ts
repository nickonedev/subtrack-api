import {
  IsEmail,
  IsString,
  MinLength,
  IsOptional,
  IsIn,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'The email address of the user',
  })
  @IsEmail({}, { message: 'Invalid email format' })
  email!: string;

  @ApiProperty({
    example: 'password123',
    description: 'A secure password (min 8 characters)',
  })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  password!: string;

  @ApiProperty({
    example: '12345678901',
    required: false,
    description: 'Tax identification number',
  })
  @IsOptional()
  @IsString()
  taxId?: string;

  @ApiProperty({
    example: 'CPF',
    required: false,
    enum: ['CPF', 'DNI', 'RFC', 'SSN', 'CUIL'],
    description: 'Type of tax identification document',
  })
  @IsOptional()
  @IsString()
  @IsIn(['CPF', 'DNI', 'RFC', 'SSN', 'CUIL'], {
    message: 'Unsupported document type',
  })
  taxType?: string;

  @ApiProperty({
    example: 'BR',
    default: 'BR',
    description: '2-letter ISO country code',
  })
  @IsOptional()
  @IsString()
  @Matches(/^[A-Z]{2}$/, {
    message: 'Country must be a 2-letter ISO code (e.g. BR, MX, ES)',
  })
  country?: string = 'BR';
}
