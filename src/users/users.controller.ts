import {
  Controller,
  Get,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get your own user profile' })
  async findOne(@Param('id') id: string, @GetUser('userId') userId: string) {
    this.assertSelf(id, userId);
    return await this.usersService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update your own user profile' })
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @GetUser('userId') userId: string,
  ) {
    this.assertSelf(id, userId);
    return await this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete your own account' })
  async remove(@Param('id') id: string, @GetUser('userId') userId: string) {
    this.assertSelf(id, userId);
    return await this.usersService.remove(id);
  }

  private assertSelf(id: string, userId: string): void {
    if (id !== userId) {
      throw new ForbiddenException('You can only access your own account');
    }
  }
}
