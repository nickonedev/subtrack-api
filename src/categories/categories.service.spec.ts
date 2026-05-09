import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesService } from './categories.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Category } from './entities/category.entity';

describe('CategoriesService', () => {
  let service: CategoriesService;

  const mockRepo = {
    create: jest.fn().mockImplementation((dto: Partial<Category>) => dto),
    save: jest
      .fn()
      .mockImplementation((cat: Partial<Category>) =>
        Promise.resolve({ id: 'uuid-1', ...cat }),
      ),
    find: jest.fn(),
    findOne: jest.fn(),
    findOneBy: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        {
          provide: getRepositoryToken(Category),
          useValue: mockRepo,
        },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a category if it does not exist', async () => {
      const dto = { name: 'New Category', color: '#000' };
      const userId = 'user-1';
      const expected = { id: 'uuid-1', ...dto, userId };

      mockRepo.findOneBy.mockResolvedValue(null);
      mockRepo.save.mockResolvedValue(expected);

      const result = await service.create(dto, userId);

      expect(result).toEqual(expected);
      expect(mockRepo.findOneBy).toHaveBeenCalled();
      expect(mockRepo.save).toHaveBeenCalled();
    });

    it('should throw error if category already exists', async () => {
      const dto = { name: 'Existing Category', color: '#000' };
      const userId = 'user-1';

      mockRepo.findOneBy.mockResolvedValue({ id: 'uuid-1', ...dto, userId });

      await expect(service.create(dto, userId)).rejects.toThrow(
        /already exists/i,
      );
    });
  });

  describe('findAll', () => {
    it('should return all categories for a user', async () => {
      const userId = 'user-1';
      const categories = [{ name: 'Cat 1', userId }];
      mockRepo.find.mockResolvedValue(categories);

      const result = await service.findAll(userId);

      expect(result).toEqual(categories);
      expect(mockRepo.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId },
        }),
      );
    });

    it('should return empty array if no categories found', async () => {
      const userId = 'user-1';
      mockRepo.find.mockResolvedValue([]);

      const result = await service.findAll(userId);

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a category if found', async () => {
      const userId = 'user-1';
      const id = 'id-1';
      const category = { id, userId, name: 'Test' };
      mockRepo.findOne.mockResolvedValue(category);

      const result = await service.findOne(id, userId);

      expect(result).toEqual(category);
    });

    it('should throw error if category not found', async () => {
      const userId = 'user-1';
      const id = 'id-1';
      mockRepo.findOne.mockResolvedValue(null);

      await expect(service.findOne(id, userId)).rejects.toThrow(
        'Category not found',
      );
    });
  });

  describe('update', () => {
    it('should update a category if found', async () => {
      const userId = 'user-1';
      const id = 'id-1';
      const dto = { name: 'Updated Category', color: '#fff' };
      const category = { id, userId, name: 'Original Name' };
      mockRepo.findOne.mockResolvedValue(category);
      mockRepo.findOneBy.mockResolvedValue(null); // No conflict
      mockRepo.save.mockResolvedValue({ ...category, ...dto });

      const result = await service.update(id, dto, userId);

      expect(result).toEqual({ ...category, ...dto });
      expect(mockRepo.findOne).toHaveBeenCalled();
      expect(mockRepo.save).toHaveBeenCalled();
    });

    it('should throw error if category not found', async () => {
      const userId = 'user-1';
      const id = 'id-1';
      const dto = { name: 'Updated Category', color: '#fff' };
      mockRepo.findOne.mockResolvedValue(null);

      await expect(service.update(id, dto, userId)).rejects.toThrow(
        'Category not found',
      );
    });
  });

  describe('delete', () => {
    it('should delete a category if found', async () => {
      const userId = 'user-1';
      const id = 'id-1';
      const category = { id, userId, name: 'Test' };
      mockRepo.findOne.mockResolvedValue(category);
      mockRepo.remove.mockResolvedValue(undefined);

      await service.delete(id, userId);

      expect(mockRepo.findOne).toHaveBeenCalled();
      expect(mockRepo.remove).toHaveBeenCalled();
    });

    it('should throw error if category not found', async () => {
      const userId = 'user-1';
      const id = 'id-1';
      mockRepo.findOne.mockResolvedValue(null);

      await expect(service.delete(id, userId)).rejects.toThrow(
        'Category not found',
      );
    });
  });
});
