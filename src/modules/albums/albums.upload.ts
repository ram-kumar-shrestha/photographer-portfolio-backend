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
};
