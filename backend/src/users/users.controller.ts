import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Query,
  Res,
  NotFoundException,
} from '@nestjs/common';
import { Response } from 'express';
import { AuthCookieService } from '../auth/auth-cookie.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserDocument } from './user.schema';
import { FindAllUsersResult, UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly authCookieService: AuthCookieService,
  ) {}

  @Get()
  findAll(@Query() query: PaginationQueryDto): Promise<FindAllUsersResult> {
    return this.usersService.findAll(query);
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseObjectIdPipe) id: string,
  ): Promise<UserDocument> {
    const user = await this.usersService.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  @Patch(':id')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser() currentUser: UserDocument,
  ): Promise<UserDocument> {
    this.assertOwnAccount(currentUser, id);
    return this.usersService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() currentUser: UserDocument,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    this.assertOwnAccount(currentUser, id);
    await this.usersService.remove(id);
    this.authCookieService.clear(response);
  }

  private assertOwnAccount(currentUser: UserDocument, id: string): void {
    if (currentUser.id !== id) {
      throw new ForbiddenException('You can only modify your own account');
    }
  }
}
