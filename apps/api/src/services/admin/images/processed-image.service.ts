import path from 'node:path';

import fs from 'fs-extra';

import { NotFoundError } from '@intake24/api/http/errors';
import type { IoC } from '@intake24/api/ioc';
import { ProcessedImage, ProcessedImagePurposes, SourceImage } from '@intake24/db';

export type SelectionImageType = 'guide' | 'as_served';

export type DestroyOptions = { includeSources?: boolean };

function processedImageService({
  fsConfig,
  logger: globalLogger,
  sourceImageService,
  imageProcessorConfig,
  imageStoreService,
}: Pick<IoC, 'fsConfig' | 'logger' | 'sourceImageService' | 'imageProcessorConfig' | 'imageStoreService'>) {
  const { images: imagesPath } = fsConfig.local;
  const logger = globalLogger.child({ service: 'ProcessedImageService' });

  const resolveSourceImage = async (sourceImageId: string): Promise<SourceImage> => {
    const sourceImage = await SourceImage.findByPk(sourceImageId, { attributes: ['id', 'path'] });
    if (!sourceImage) {
      logger.warn(
        `resolveSourceImage: Source image (${sourceImageId}) for selection image not found.`,
      );
      throw new NotFoundError();
    }

    try {
      await fs.access(path.join(imagesPath, sourceImage.path), fs.constants.F_OK);
    }
    catch (err) {
      if (err instanceof Error) {
        const { message, name, stack } = err;
        logger.error(`${name}: ${message}`, { stack });
      }
      else {
        logger.error(err);
      }

      throw new NotFoundError();
    }

    return sourceImage;
  };

  const createAsServedImages = async (
    id: string,
    sourceImage: SourceImage | string,
  ): Promise<[ProcessedImage, ProcessedImage]> => {
    const image = typeof sourceImage === 'string' ? await resolveSourceImage(sourceImage) : sourceImage;
    const buff = await imageStoreService.downloadAsBuffer(image.path);
    const { path: mainPath } = await imageStoreService.uploadFromBuffer(buff, 'processed', 'as_served', {
      width: imageProcessorConfig.asServed.width,
      quality: 85,
    });
    const { path: thumbPath } = await imageStoreService.uploadFromBuffer(buff, 'processed', 'as_served', {
      width: imageProcessorConfig.asServed.thumbnailWidth,
      quality: 85,
    });

    logger.info(`Image map "${id}" uploaded to paths "${mainPath}" and "${thumbPath}"`);

    return Promise.all([
      ProcessedImage.create({
        path: mainPath,
        sourceId: image.id,
        purpose: ProcessedImagePurposes.AsServedMainImage,
      }),
      ProcessedImage.create({
        path: thumbPath,
        sourceId: image.id,
        purpose: ProcessedImagePurposes.AsServedThumbnail,
      }),
    ]);
  };

  const createImageMapBaseImage = async (
    id: string,
    sourceImage: SourceImage | string,
  ): Promise<ProcessedImage> => {
    const image = typeof sourceImage === 'string' ? await resolveSourceImage(sourceImage) : sourceImage;
    const buff = await imageStoreService.downloadAsBuffer(image.path);
    const { path } = await imageStoreService.uploadFromBuffer(buff, 'processed', 'image_maps', {
      width: imageProcessorConfig.imageMaps.width,
      quality: 85,
    });

    logger.info(`Image map "${id}" uploaded to path "${path}"`);

    return ProcessedImage.create({
      path,
      sourceId: image.id,
      purpose: ProcessedImagePurposes.ImageMapBaseImage,
    });
  };

  const createSelectionImage = async (
    id: string,
    sourceImage: SourceImage | string,
    type: SelectionImageType,
  ): Promise<ProcessedImage> => {
    const image = typeof sourceImage === 'string' ? await resolveSourceImage(sourceImage) : sourceImage;
    const buff = await imageStoreService.downloadAsBuffer(image.path);
    const { path } = await imageStoreService.uploadFromBuffer(buff, 'processed', type, {
      width: imageProcessorConfig.optionSelection.width,
      height: imageProcessorConfig.optionSelection.height,
      quality: 85,
    });

    logger.info(`Selection image "${id}" uploaded to path "${path}"`);

    return ProcessedImage.create({
      path,
      sourceId: image.id,
      purpose: ProcessedImagePurposes.SelectionImage,
    });
  };

  const createDrinkScaleBaseImage = async (
    drinkwareSetId: string,
    sourceImage: SourceImage | string,
  ): Promise<ProcessedImage> => {
    const image = typeof sourceImage === 'string' ? await resolveSourceImage(sourceImage) : sourceImage;
    const buff = await imageStoreService.downloadAsBuffer(image.path);
    const { path } = await imageStoreService.uploadFromBuffer(buff, 'processed', 'drink_scale', {
      width: imageProcessorConfig.drinkScale.width,
      quality: 85,
    });

    logger.info(`Drinkware image "${drinkwareSetId}" uploaded to path "${path}"`);

    return ProcessedImage.create({
      path,
      sourceId: image.id,
      purpose: ProcessedImagePurposes.DrinkScaleBaseImage,
    });
  };

  const createFoodThumbnailImage = async (
    foodLocalId: string,
    sourceImage: SourceImage | string,
  ): Promise<ProcessedImage> => {
    const image = typeof sourceImage === 'string' ? await resolveSourceImage(sourceImage) : sourceImage;
    const buff = await imageStoreService.downloadAsBuffer(image.path);
    const { path } = await imageStoreService.uploadFromBuffer(buff, 'processed', 'food_thumbnail', {
      width: imageProcessorConfig.foodThumbnailImage.width,
      quality: 85,
    });

    logger.info(`Food thumbnail image "${foodLocalId}" uploaded to path "${path}"`);

    return ProcessedImage.create({
      path,
      sourceId: image.id,
      purpose: ProcessedImagePurposes.FoodThumbnailImage,
    });
  };

  const destroy = async (imageId: string, options: DestroyOptions = {}): Promise<void> => {
    const processedImage = await ProcessedImage.findByPk(imageId, {
      attributes: ['id', 'path', 'sourceId'],
    });
    if (!processedImage) {
      logger.warn(`destroy: processed image not found. (ID: ${imageId})`);
      return;
    }

    await processedImage.destroy();

    try {
      await fs.unlink(path.join(imagesPath, processedImage.path));
    }
    catch (err) {
      if (err instanceof Error) {
        const { message, name, stack } = err;
        logger.error(`${name}: ${message}`, { stack });
        return;
      }

      logger.error(err);
    }

    const { includeSources } = options;
    if (includeSources)
      await sourceImageService.destroy(processedImage.sourceId);
  };

  return {
    createAsServedImages,
    createImageMapBaseImage,
    createSelectionImage,
    createDrinkScaleBaseImage,
    createFoodThumbnailImage,
    destroy,
  };
}

export default processedImageService;

export type ProcessedImageService = ReturnType<typeof processedImageService>;
