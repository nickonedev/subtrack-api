import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { SubscriptionsService } from './subscriptions.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { Subscription } from './entities/subscription.entity';
import { NotFoundException } from '@nestjs/common';
import { BillingCycle } from './enums/billing-cycle.enum';
import { CategoriesService } from '../categories/categories.service';

describe('SubscriptionService', () => {
  let service: SubscriptionsService;

  const mockRepo = {
    create: jest.fn().mockImplementation((sub: Partial<Subscription>) => sub),
    save: jest
      .fn()
      .mockImplementation((sub) => Promise.resolve({ id: 'uuid', ...sub })),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  const mockCategoriesService = {
    findOne: jest.fn().mockResolvedValue({ id: 'cat-uuid' }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubscriptionsService,
        { provide: getRepositoryToken(Subscription), useValue: mockRepo },
        { provide: CategoriesService, useValue: mockCategoriesService },
      ],
    }).compile();

    service = module.get<SubscriptionsService>(SubscriptionsService);
  });

  const userId = 'user-uuid';

  describe('create', () => {
    it('Should create a new subscription and calculate its next payment date', async () => {
      const dto: CreateSubscriptionDto = {
        name: 'Netflix',
        price: 10,
        billingCycle: BillingCycle.MONTHLY,
        currency: 'USD',
        startDate: '2024-04-08T00:00:00Z',
        categoryId: 'cat-uuid',
      };

      const result = await service.create(dto, userId);

      expect(mockCategoriesService.findOne).toHaveBeenCalledWith(
        'cat-uuid',
        userId,
      );
      expect(mockRepo.create).toHaveBeenCalled();
      expect(mockRepo.save).toHaveBeenCalled();
      expect(result).toEqual(
        expect.objectContaining({
          name: dto.name,
          price: dto.price,
          userId,
        }),
      );
      expect(result.nextPaymentDate!.toISOString()).toContain('2024-05-08');
    });
  });

  describe('findAll', () => {
    it('Should return an array of subscriptions', async () => {
      const mockList = [{ name: 'Netflix' }];
      mockRepo.find.mockResolvedValue(mockList);

      const result = await service.findAll(userId);

      expect(result).toEqual(mockList);
    });
  });

  describe('findOne', () => {
    it('Should return a single subscription when found', async () => {
      const mockSub = { id: 'uuid-1', name: 'Netflix' };
      mockRepo.findOne.mockResolvedValue(mockSub);

      const result = await service.findOne('uuid-1', userId);

      expect(result).toEqual(mockSub);
    });

    it('Should throw a NotFoundException when subscription does not exist', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      await expect(service.findOne('invalid-id', userId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('Should update a subscription successfully', async () => {
      const existingSub = {
        id: 'uuid-1',
        name: 'Netflix',
        billingCycle: BillingCycle.MONTHLY,
        startDate: new Date(),
      };
      const updateDto: UpdateSubscriptionDto = { name: 'Netflix Premium' };

      mockRepo.findOne.mockResolvedValue(existingSub);
      mockRepo.save.mockImplementation((sub) => Promise.resolve(sub));

      const result = await service.update('uuid-1', updateDto, userId);

      expect(result.name).toBe('Netflix Premium');
      expect(mockRepo.save).toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('Should delete a subscription successfully', async () => {
      const existingSub = { id: 'uuid-1', name: 'Netflix' };
      mockRepo.findOne.mockResolvedValue(existingSub);

      await service.remove('uuid-1', userId);

      expect(mockRepo.remove).toHaveBeenCalledWith(existingSub);
    });
  });
});
