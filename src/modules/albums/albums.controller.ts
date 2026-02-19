import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { User } from '../users/entities/user.entity';
import { AlbumsService } from './albums.service';
import { buildPhotoUrl, multerOpts } from './albums.upload';
import { CreateAlbumDto } from './dto/create-album.dto';
import { UpdateAlbumDto } from './dto/update-album.dto';

@Controller('albums')
export class AlbumsController {
  constructor(private readonly albumsService: AlbumsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FilesInterceptor('photos', 20, multerOpts))
  async create(
    @Body() createAlbumDto: CreateAlbumDto,
    @UploadedFiles() files: Express.Multer.File[],
    @CurrentUser() user: User,
  ) {
    const photos = (files ?? []).map((file) =>
      buildPhotoUrl(user.id, file.filename),
    );
    const data = await this.albumsService.create(
      user.id,
      createAlbumDto,
      photos,
    );
    return {
      data,
      message: 'Album created successfully',
    };
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll() {
    const data = await this.albumsService.findAll();
    return {
      data,
      message: 'Albums retrieved successfully',
    };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async findMine(@CurrentUser() user: User) {
    const data = await this.albumsService.findMine(user.id);
    return {
      data,
      message: 'Your albums retrieved successfully',
    };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    const data = await this.albumsService.findOne(id);
    return {
      data,
      message: 'Album retrieved successfully',
    };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FilesInterceptor('photos', 20, multerOpts))
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updateAlbumDto: UpdateAlbumDto,
    @UploadedFiles() files: Express.Multer.File[],
    @CurrentUser() user: User,
  ) {
    const addPhotos = (files ?? []).map((file) =>
      buildPhotoUrl(user.id, file.filename),
    );
    const data = await this.albumsService.update(
      id,
      user.id,
      updateAlbumDto,
      addPhotos,
    );
    return {
      data,
      message: 'Album updated successfully',
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  async remove(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser() user: User,
  ) {
    const data = await this.albumsService.remove(id, user.id);
    return {
      data,
      message: 'Album deleted successfully',
    };
  }
}
