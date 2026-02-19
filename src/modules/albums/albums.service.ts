import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { unlink } from 'fs/promises';
import { join } from 'path';
import { Repository } from 'typeorm';
import { CreateAlbumDto } from './dto/create-album.dto';
import { UpdateAlbumDto } from './dto/update-album.dto';
import { Album } from './entities/album.entity';

@Injectable()
export class AlbumsService {
  constructor(
    @InjectRepository(Album)
    private readonly albumsRepository: Repository<Album>,
  ) {}

  async create(
    userId: string,
    createAlbumDto: CreateAlbumDto,
    photos: string[],
  ) {
    const album = this.albumsRepository.create({
      ...createAlbumDto,
      photos: photos.length ? photos : (createAlbumDto.photos ?? []),
      userId,
    });

    return await this.albumsRepository.save(album);
  }

  async findAll() {
    const data = await this.albumsRepository.find({
      relations: { user: true },
      select: { user: { id: true } },
      order: { updatedAt: 'DESC' },
    });

    return data;
  }

  async findOne(id: string) {
    const album = await this.albumsRepository.findOne({
      where: { id },
      relations: { user: true },
      select: { user: { id: true } },
    });
    if (!album) {
      throw new NotFoundException(`Album with ID ${id} not found`);
    }
    return album;
  }

  async findMine(userId: string) {
    const data = await this.albumsRepository.find({
      where: { userId },
      order: { updatedAt: 'DESC' },
    });

    return data;
  }

  async update(
    id: string,
    userId: string,
    updateAlbumDto: UpdateAlbumDto,
    addPhotos: string[],
  ) {
    const album = await this.findOne(id);

    if (album.userId !== userId) {
      throw new ForbiddenException('You can only update your own albums');
    }

    if (updateAlbumDto.title !== undefined) {
      album.title = updateAlbumDto.title;
    }
    if (updateAlbumDto.category !== undefined) {
      album.category = updateAlbumDto.category;
    }
    if (updateAlbumDto.description !== undefined) {
      album.description = updateAlbumDto.description;
    }
    const originalPhotos = [...(album.photos ?? [])];

    if (addPhotos.length) {
      const merged = new Set([...(album.photos ?? []), ...addPhotos]);
      album.photos = Array.from(merged);
    }

    if (updateAlbumDto.removePhotos?.length) {
      const removeSet = new Set(updateAlbumDto.removePhotos);
      album.photos = (album.photos ?? []).filter(
        (photo) => !removeSet.has(photo),
      );
    }

    const updated = await this.albumsRepository.save(album);

    const removedPhotos = originalPhotos.filter(
      (photo) => !updated.photos?.includes(photo),
    );
    await this.deleteFiles(userId, removedPhotos);

    return updated;
  }

  async remove(id: string, userId: string) {
    const album = await this.findOne(id);

    if (album.userId !== userId) {
      throw new ForbiddenException('You can only delete your own albums');
    }

    await this.deleteFiles(userId, album.photos ?? []);
    await this.albumsRepository.remove(album);

    return album;
  }

  private async deleteFiles(userId: string, photos: string[]) {
    if (!photos.length) {
      return;
    }

    await Promise.all(
      photos.map(async (photoPath) => {
        try {
          const filename = photoPath.split('/').pop();
          await unlink(join(process.cwd(), 'uploads', userId, filename));
        } catch (error) {
          if (error?.code !== 'ENOENT') {
            throw error;
          }
        }
      }),
    );
  }
}
