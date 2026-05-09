import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { addDays, addMonths, addYears, parseISO } from 'date-fns';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { Subscription } from './entities/subscription.entity';
import { BillingCycle } from './enums/billing-cycle.enum';
import { CategoriesService } from '../categories/categories.service';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(Subscription)
    private readonly subscriptionRepository: Repository<Subscription>,
    private readonly categoriesService: CategoriesService,
  ) {}

  async create(
    createSubscriptionDto: CreateSubscriptionDto,
    userId: string,
  ): Promise<Subscription> {
    // Validate category existence
    if (createSubscriptionDto.categoryId) {
      await this.categoriesService.findOne(
        createSubscriptionDto.categoryId,
        userId,
      );
    }

    const nextPaymentDate = this.calculateNextPaymentDate(
      parseISO(createSubscriptionDto.startDate),
      createSubscriptionDto.billingCycle,
    );

    const subscription = this.subscriptionRepository.create({
      name: createSubscriptionDto.name,
      price: createSubscriptionDto.price,
      currency: createSubscriptionDto.currency,
      billingCycle: createSubscriptionDto.billingCycle,
      startDate: parseISO(createSubscriptionDto.startDate),
      categoryId: createSubscriptionDto.categoryId,
      userId,
      nextPaymentDate,
    });

    return await this.subscriptionRepository.save(subscription);
  }

  async findAll(userId: string): Promise<Subscription[]> {
    return await this.subscriptionRepository.find({
      where: { userId, isActive: true },
      order: { nextPaymentDate: 'ASC' },
      relations: { category: true },
    });
  }

  async findOne(id: string, userId: string): Promise<Subscription> {
    const subscription = await this.subscriptionRepository.findOne({
      where: { id, userId },
      relations: { category: true },
    });

    if (!subscription) {
      throw new NotFoundException(`Subscription not found`);
    }

    return subscription;
  }

  async update(
    id: string,
    updateSubscriptionDto: UpdateSubscriptionDto,
    userId: string,
  ): Promise<Subscription> {
    const subscription = await this.findOne(id, userId);

    // Recalculate next payment date if core fields change
    if (updateSubscriptionDto.startDate || updateSubscriptionDto.billingCycle) {
      const startDate = updateSubscriptionDto.startDate
        ? parseISO(updateSubscriptionDto.startDate)
        : subscription.startDate;

      const billingCycle =
        updateSubscriptionDto.billingCycle || subscription.billingCycle;

      subscription.nextPaymentDate = this.calculateNextPaymentDate(
        startDate,
        billingCycle,
      );
    }

    // Validate new category if provided
    if (updateSubscriptionDto.categoryId) {
      await this.categoriesService.findOne(
        updateSubscriptionDto.categoryId,
        userId,
      );
    }

    Object.assign(subscription, updateSubscriptionDto);
    return await this.subscriptionRepository.save(subscription);
  }

  async remove(id: string, userId: string): Promise<void> {
    const subscription = await this.findOne(id, userId);
    await this.subscriptionRepository.remove(subscription);
  }

  private calculateNextPaymentDate(
    startDate: Date,
    billingCycle: BillingCycle,
  ): Date {
    switch (billingCycle) {
      case BillingCycle.WEEKLY:
        return addDays(startDate, 7);
      case BillingCycle.MONTHLY:
        return addMonths(startDate, 1);
      case BillingCycle.YEARLY:
        return addYears(startDate, 1);
      default:
        return addMonths(startDate, 1);
    }
  }
}
