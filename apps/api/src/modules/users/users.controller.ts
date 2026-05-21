import { Controller, Get, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@edupulse/shared';
import { UsersService } from './users.service';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}

  @Get(':id')
  @Roles(Role.CENTER_ADMIN, Role.SUPERADMIN)
  findOne(@Param('id') id: string) {
    return this.users.findById(id);
  }
}
