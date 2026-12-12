import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');

describe('UsersService', () => {
  let service: UsersService;

  const mockUser = {
    id: 'uuid-1',
    email: 'test@example.com',
    password: 'hashed-password',
    country: 'BR',
    taxId: '12345678901',
  };

  const mockUsersRepository = {
    create: jest.fn().mockReturnValue(mockUser),
    save: jest.fn().mockResolvedValue(mockUser),
    find: jest.fn().mockResolvedValue([mockUser]),
    findOneBy: jest.fn().mockResolvedValue(mockUser),
    remove: jest.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUsersRepository,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  describe('create', () => {
    it('should successfully create a user with a hashed password', async () => {
      const createUserDto = {
        email: 'test@example.com',
        password: 'password123',
        country: 'BR',
        taxId: '12345678901',
      };

      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');

      const result = await service.create(createUserDto);

      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
      expect(mockUsersRepository.create).toHaveBeenCalledWith({
        ...createUserDto,
        password: 'hashed-password',
      });
      expect(mockUsersRepository.save).toHaveBeenCalled();
      expect(result).toEqual(mockUser);
    });
  });

  describe('findAll', () => {
    it('should return an array of users', async () => {
      const result = await service.findAll();
      expect(result).toEqual([mockUser]);
      expect(mockUsersRepository.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a user if found', async () => {
      const result = await service.findOne('uuid-1');
      expect(result).toEqual(mockUser);
      expect(mockUsersRepository.findOneBy).toHaveBeenCalledWith({
        id: 'uuid-1',
      });
    });

    it('should throw NotFoundException if user not found', async () => {
      mockUsersRepository.findOneBy.mockResolvedValueOnce(null);
      await expect(service.findOne('uuid-invalid')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a user', async () => {
      const updateUserDto = { country: 'MX' };
      const result = await service.update('uuid-1', updateUserDto);

      expect(mockUsersRepository.save).toHaveBeenCalled();
      expect(result).toEqual(mockUser);
    });

    it('should hash a new password before saving', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('new-hashed-password');
      mockUsersRepository.findOneBy.mockResolvedValueOnce({ ...mockUser });

      await service.update('uuid-1', { password: 'new-password' });

      expect(bcrypt.hash).toHaveBeenCalledWith('new-password', 10);
      expect(mockUsersRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ password: 'new-hashed-password' }),
      );
    });
  });

  describe('remove', () => {
    it('should remove a user', async () => {
      await service.remove('uuid-1');
      expect(mockUsersRepository.remove).toHaveBeenCalled();
    });
  });
});
