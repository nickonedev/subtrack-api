import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException, ConflictException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');

describe('AuthService', () => {
  let service: AuthService;

  const mockUsersService = {
    findByEmail: jest.fn(),
    create: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('mock-token'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('login', () => {
    it('should return an access token and user when credentials are valid', async () => {
      const loginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      const mockUser = {
        id: 'uuid-1',
        email: 'test@example.com',
        password: 'hashed-password',
      };

      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.login(loginDto);

      expect(result.access_token).toBe('mock-token');
      expect(result.user.email).toBe('test@example.com');
      expect(result.user.id).toBe(mockUser.id);

      expect(mockJwtService.sign).toHaveBeenCalledWith({
        sub: mockUser.id,
        email: mockUser.email,
      });
    });

    it('should throw UnauthorizedException when password is invalid', async () => {
      const loginDto = {
        email: 'test@example.com',
        password: 'wrong-password',
      };
      const mockUser = {
        id: 'uuid-1',
        email: 'test@example.com',
        password: 'hashed-password',
      };

      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('register', () => {
    it('should register a new user and return the token (auto-login)', async () => {
      const dto = {
        email: 'new@example.com',
        password: 'password123',
      };

      const createdUser = {
        id: 'uuid-2',
        email: 'new@example.com',
      };

      mockUsersService.findByEmail.mockResolvedValue(null);
      mockUsersService.create.mockResolvedValue(createdUser);

      jest.spyOn(service, 'login').mockResolvedValue({
        access_token: 'new-token',
        user: createdUser,
      });

      const result = await service.register(dto);

      expect(result.access_token).toBe('new-token');
      expect(mockUsersService.findByEmail).toHaveBeenCalledWith(dto.email);
    });

    it('should throw ConflictException if the email is already registered', async () => {
      const dto = {
        email: 'existing@example.com',
        password: 'password123',
      };

      mockUsersService.findByEmail.mockResolvedValue({ id: 'uuid-1' });

      await expect(service.register(dto)).rejects.toThrow(ConflictException);
      expect(mockUsersService.findByEmail).toHaveBeenCalledWith(dto.email);
    });
  });
});
