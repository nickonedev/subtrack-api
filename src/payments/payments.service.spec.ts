import { Test, TestingModule } from '@nestjs/testing';
import { PaymentsService } from './payments.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Payment } from './entities/payment.entity';
import { NotFoundException } from '@nestjs/common';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';

describe('PaymentsService', () => {
  let service: PaymentsService;
  const mockUserId = 'user-1';

  const mockRepo = {
    create: jest.fn().mockImplementation((dto: Partial<Payment>) => dto),
    save: jest
      .fn()
      .mockImplementation((pay: Partial<Payment>) =>
        Promise.resolve({ id: 'uuid-1', ...pay }),
      ),
    find: jest.fn(),
    findOne: jest.fn(),
    softRemove: jest.fn(),
  };

  const mockRepoSub = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
        {
          provide: getRepositoryToken(Payment),
          useValue: mockRepo,
        },
        {
          provide: SubscriptionsService,
          useValue: mockRepoSub,
        },
      ],
    }).compile();

    service = module.get<PaymentsService>(PaymentsService);
  });

  describe('create', () => {
    it('should create a payment and save it', async () => {
      const dto = {
        subscriptionId: 'sub-1',
        amount: 20,
        paymentDate: '2024-01-01',
      };

      const result = await service.create(dto, mockUserId);

      expect(result).toHaveProperty('id', 'uuid-1');
      expect(mockRepo.save).toHaveBeenCalled();
      expect(mockRepo.create).toHaveBeenCalledWith({
        ...dto,
        userId: mockUserId,
      });
      expect(mockRepoSub.findOne).toHaveBeenCalledWith('sub-1', mockUserId);
    });

    it('should throw NotFoundException if subscription not found', async () => {
      const dto = {
        subscriptionId: 'sub-1',
        amount: 20,
        paymentDate: '2024-01-01',
      };

      mockRepoSub.findOne.mockRejectedValue(new NotFoundException());

      await expect(service.create(dto, mockUserId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findAll', () => {
    it('should return all payments for the user', async () => {
      const payments = [{ id: 'uuid-1', userId: mockUserId, amount: 20 }];
      mockRepo.find.mockResolvedValue(payments);

      const result = await service.findAll(mockUserId);

      expect(result).toEqual(payments);
      expect(mockRepo.find).toHaveBeenCalled();
    });

    it('should return an empty array if no payments found', async () => {
      mockRepo.find.mockResolvedValue([]);
      const result = await service.findAll(mockUserId);

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a payment if found', async () => {
      const payment = { id: 'uuid-1', userId: mockUserId };
      mockRepo.findOne.mockResolvedValue(payment);

      const result = await service.findOne('uuid-1', mockUserId);

      expect(result).toEqual(payment);
    });

    it('should throw NotFoundException if payment not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      await expect(service.findOne('uuid-1', mockUserId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('delete', () => {
    it('should soft delete a payment', async () => {
      const payment = { id: 'uuid-1', userId: mockUserId };
      mockRepo.findOne.mockResolvedValue(payment);

      await service.delete('uuid-1', mockUserId);

      expect(mockRepo.softRemove).toHaveBeenCalledWith(payment);
    });

    it('should throw NotFoundException if payment not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      await expect(service.delete('uuid-1', mockUserId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
