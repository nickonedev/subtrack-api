import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { GetUser } from 'src/auth/decorators/get-user.decorator';

@ApiTags('Payments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @ApiOperation({ summary: 'Record a new subscription payment' })
  create(
    @Body() createPaymentDto: CreatePaymentDto,
    @GetUser('userId') userId: string,
  ) {
    return this.paymentsService.create(createPaymentDto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all payments for the current user' })
  findAll(@GetUser('userId') userId: string) {
    return this.paymentsService.findAll(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details of a specific payment' })
  findOne(@Param('id') id: string, @GetUser('userId') userId: string) {
    return this.paymentsService.findOne(id, userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a payment record' })
  update(
    @Param('id') id: string,
    @Body() updatePaymentDto: UpdatePaymentDto,
    @GetUser('userId') userId: string,
  ) {
    return this.paymentsService.update(id, updatePaymentDto, userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft-delete a payment record' })
  remove(@Param('id') id: string, @GetUser('userId') userId: string) {
    return this.paymentsService.delete(id, userId);
  }
}
