import { BadRequestException } from '@nestjs/common';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { existsSync, mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { User } from '../users/entities/user.entity';

const uploadsPath = join(process.cwd(), 'uploads');
if (!existsSync(uploadsPath)) {
  mkdirSync(uploadsPath, { recursive: true });
}

const ensureUserFolder = (userId: string) => {
  const userPath = join(uploadsPath, userId);
  if (!existsSync(userPath)) {
    mkdirSync(userPath, { recursive: true });
  }
  return userPath;
};

export const buildPhotoUrl = (userId: string, filename: string): string => {
  return `/uploads/${userId}/${filename}`;
};

export const multerOpts: MulterOptions = {
  storage: diskStorage({
    destination: (req, _file, callback) => {
      const userId = (req.user as User)?.id;
      callback(null, ensureUserFolder(userId));
    },
    filename: (req, file, callback) => {
      const safeName = file.originalname.replace(/\s+/g, '-');
      callback(null, `${safeName}${extname(file.originalname)}`);
    },
  }),
  fileFilter: (req, file, callback) => {
    const allowedMimeTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp',
      'image/svg+xml',
      'image/bmp',
      'image/tiff',
    ];

    // Check mime type
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return callback(
        new BadRequestException(
          `Invalid file type. Only image files are allowed. Received: ${file.mimetype}`,
        ),
        false,
      );
    }

    const allowedExtensions = [
      '.jpg',
      '.jpeg',
      '.png',
      '.gif',
      '.webp',
      '.svg',
      '.bmp',
      '.tiff',
      '.tif',
    ];
    const fileExtension = extname(file.originalname).toLowerCase();

    if (!allowedExtensions.includes(fileExtension)) {
      return callback(
        new BadRequestException(
          `Invalid file extension. Only image files are allowed. Received: ${fileExtension}`,
        ),
        false,
      );
    }

    callback(null, true);
  },
};
