import { randomUUID } from 'node:crypto';
import path from 'node:path';

import axios from 'axios';
import fs from 'fs-extra';

import sharp from 'sharp';
import type { IoC } from '@intake24/api/ioc';
import type { SourceImageType, UploadSourceImageInput } from '@intake24/common/types/http/admin';
import { SourceImage } from '@intake24/db';

function sourceImageService({
  fsConfig,
  imageProcessorConfig,
  logger: globalLogger,
  s3,
  cryptoService,
}: Pick<IoC, 'fsConfig' | 'logger' | 'imageProcessorConfig' | 's3' | 'cryptoService'>) {
  const { images: imagesPath } = fsConfig.local;
  const logger = globalLogger.child({ service: 'SourceImageService' });

  const uploadSourceImage = async (
    input: UploadSourceImageInput,
    type: SourceImageType,
  ): Promise<SourceImage> => {
    const { id, file, uploader } = input;

    const filename = `${randomUUID()}${path.extname(file.originalname)}`;

    const sourceDir = path.posix.join('source', type, id);
    const sourceThumbDir = path.posix.join('source', 'thumbnails', type, id);

    const sourcePath = path.posix.join(sourceDir, filename);
    const sourceThumbPath = path.posix.join(sourceThumbDir, filename);

    for (const dir of [sourceDir, sourceThumbDir])
      await fs.ensureDir(path.join(imagesPath, dir));

    await fs.copy(file.path, path.join(imagesPath, sourcePath));

    await sharp(path.join(imagesPath, sourcePath))
      .resize(
        imageProcessorConfig.source.thumbnailWidth,
        imageProcessorConfig.source.thumbnailHeight,
      )
      .jpeg({ mozjpeg: true })
      .toFile(path.join(imagesPath, sourceThumbPath));

    return SourceImage.create({
      path: sourcePath,
      uploader: uploader.toString(),
      uploadedAt: new Date(),
      thumbnailPath: sourceThumbPath,
    });
  };

  const uploadSourceImageS3 = async (input: UploadSourceImageInput, type: SourceImageType): Promise<SourceImage> => {
    if (!s3.isEnabled()) {
      return uploadSourceImage(input, type);
    }

    const { file, uploader } = input;

    // Process source
    // Resize to a manageable width and quality for storage and processing
    const sourceBuff = await sharp(file.path)
      .resize({ width: 1200 })
      .jpeg({ quality: 85, mozjpeg: true })
      .toBuffer();

    const sourceHash = await cryptoService.getBufferHash(sourceBuff);
    const sourcePath = path.posix.join('source', type, `${sourceHash.substring(0, 12)}${path.extname(file.originalname)}`);
    const sourceS3Info = await s3.putObject(sourcePath, sourceBuff, sourceBuff.length, file.originalname.endsWith('.png') ? 'image/png' : 'image/jpeg');
    if (!sourceS3Info || !sourceS3Info.etag) {
      logger.error(`Failed to upload source image to S3. (Path: ${sourcePath})`);
      throw new Error('Failed to upload source image');
    }

    // Process thumbnail
    const thumbBuff = await sharp(file.path)
      .resize(
        imageProcessorConfig.source.thumbnailWidth,
        imageProcessorConfig.source.thumbnailHeight,
      )
      .jpeg({ quality: 85, mozjpeg: true })
      .toBuffer();

    const thumbHash = await cryptoService.getBufferHash(thumbBuff);
    const sourceThumbPath = path.posix.join('source', type, `${thumbHash.substring(0, 12)}${path.extname(file.originalname)}`);
    const sourceThumbS3Info = await s3.putObject(sourceThumbPath, thumbBuff, thumbBuff.length, file.originalname.endsWith('.png') ? 'image/png' : 'image/jpeg');
    if (!sourceThumbS3Info || !sourceThumbS3Info.etag) {
      logger.error(`Failed to upload source thumbnail to S3. (Path: ${sourceThumbPath})`);
      throw new Error('Failed to upload source thumbnail');
    }

    return SourceImage.create({
      path: sourcePath,
      uploader: uploader.toString(),
      uploadedAt: new Date(),
      thumbnailPath: sourceThumbPath,
    });
  };

  const destroy = async (sourceImageId: string | string[]): Promise<void> => {
    const sourceImages = await SourceImage.findAll({
      attributes: ['id', 'path', 'thumbnailPath'],
      where: { id: sourceImageId },
    });

    for (const sourceImage of sourceImages) {
      await sourceImage.destroy();

      try {
        await fs.unlink(path.join(imagesPath, sourceImage.path));
        await fs.unlink(path.join(imagesPath, sourceImage.thumbnailPath));
      }
      catch (err) {
        if (err instanceof Error) {
          const { message, name, stack } = err;
          logger.error(`${name}: ${message}`, { stack });
          return;
        }

        logger.error(err);
      }
    }
  };

  return {
    uploadSourceImage,
    uploadSourceImageS3,
    destroy,
  };
}

export default sourceImageService;

export type SourceImageService = ReturnType<typeof sourceImageService>;
