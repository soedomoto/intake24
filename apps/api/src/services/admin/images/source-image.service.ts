import path from 'node:path';

import fs from 'fs-extra';

import type { IoC } from '@intake24/api/ioc';
import type { SourceImageType, UploadSourceImageInput } from '@intake24/common/types/http/admin';
import { SourceImage } from '@intake24/db';

function sourceImageService({
  fsConfig,
  imageProcessorConfig,
  logger: globalLogger,
  imageStoreService,
}: Pick<IoC, 'fsConfig' | 'logger' | 'imageProcessorConfig' | 'imageStoreService'>) {
  const { images: imagesPath } = fsConfig.local;
  const logger = globalLogger.child({ service: 'SourceImageService' });

  const uploadSourceImage = async (input: UploadSourceImageInput, type: SourceImageType): Promise<SourceImage> => {
    const { file, uploader } = input;

    // Process source
    // Resize to a manageable width and quality for storage and processing
    const { path: sourcePath, buffer: sourceBuff } = await imageStoreService.uploadFromFile(file.path, 'source', type, { width: 1200, quality: 85 });
    // Process thumbnail
    const { path: thumbnailPath } = await imageStoreService.uploadFromBuffer(sourceBuff, 'source', type, {
      width: imageProcessorConfig.source.thumbnailWidth,
      height: imageProcessorConfig.source.thumbnailHeight,
      quality: 85,
    });

    logger.info(`Source image uploaded to path "${sourcePath}"`);

    return SourceImage.create({
      path: sourcePath,
      thumbnailPath,
      uploader: uploader.toString(),
      uploadedAt: new Date(),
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
    destroy,
  };
}

export default sourceImageService;

export type SourceImageService = ReturnType<typeof sourceImageService>;
