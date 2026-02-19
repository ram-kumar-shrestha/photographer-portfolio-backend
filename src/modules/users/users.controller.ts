import {
  Body,
  Controller,
  Param,
  Patch,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from './entities/user.entity';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Patch(':id/profile')
  @UseGuards(JwtAuthGuard)
  async updateProfile(
    @Param('id') id: string,
    @Body() updateProfileDto: UpdateUserDto,
    @CurrentUser() user: User,
  ) {
    // Ensure user can only update their own profile
    if (user.id !== id) {
      throw new ForbiddenException('You can only update your own profile');
    }
    const data = await this.usersService.update(id, updateProfileDto);
    return {
      data,
      message: 'Profile updated successfully',
    };
  }
}
