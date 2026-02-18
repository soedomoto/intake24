import { randomUUID } from 'node:crypto';
import path from 'node:path';

import fs from 'fs-extra';
import sharp from 'sharp';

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
  s3,
  cryptoService,
}: Pick<IoC, 'fsConfig' | 'logger' | 'sourceImageService' | 'imageProcessorConfig' | 's3' | 'cryptoService'>) {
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
    const image
      = typeof sourceImage === 'string' ? await resolveSourceImage(sourceImage) : sourceImage;

    const fileName = `${randomUUID()}${path.extname(image.path)}`;
    const fileDir = path.posix.join('as_served', id);
    const fullPath = path.posix.join(fileDir, fileName);

    const thumbFileName = `${randomUUID()}${path.extname(image.path)}`;
    const thumbFileDir = path.posix.join('as_served', id, 'thumbnails');
    const thumbFullPath = path.posix.join(fileDir, thumbFileName);

    await Promise.all([
      fs.ensureDir(path.join(imagesPath, fileDir)),
      fs.ensureDir(path.join(imagesPath, thumbFileDir)),
    ]);

    await Promise.all([
      sharp(path.join(imagesPath, image.path))
        .resize(imageProcessorConfig.asServed.width)
        .jpeg({ mozjpeg: true })
        .toFile(path.join(imagesPath, fullPath)),
      sharp(path.join(imagesPath, image.path))
        .resize(imageProcessorConfig.asServed.thumbnailWidth)
        .jpeg({ mozjpeg: true })
        .toFile(path.join(imagesPath, thumbFullPath)),
    ]);

    return Promise.all([
      ProcessedImage.create({
        path: fullPath,
        sourceId: image.id,
        purpose: ProcessedImagePurposes.AsServedMainImage,
      }),
      ProcessedImage.create({
        path: thumbFullPath,
        sourceId: image.id,
        purpose: ProcessedImagePurposes.AsServedThumbnail,
      }),
    ]);
  };

  const createAsServedImagesS3 = async (
    id: string,
    sourceImage: SourceImage | string,
  ): Promise<[ProcessedImage, ProcessedImage]> => {
    if (!s3.isEnabled()) {
      return createAsServedImages(id, sourceImage);
    }

    const image = typeof sourceImage === 'string' ? await resolveSourceImage(sourceImage) : sourceImage;
    let srcImgStream = await s3.getObject(image.path);

    const mainResizer = sharp()
      .resize(imageProcessorConfig.asServed.width)
      .jpeg({ mozjpeg: true });

    const mainBuff = await srcImgStream.pipe(mainResizer).toBuffer();
    const mainHash = await cryptoService.getBufferHash(mainBuff);
    const mainPath = path.posix.join('as_served', `${mainHash.substring(0, 12)}${path.extname(image.path)}`);

    const mainObjInfo = await s3.putObject(mainPath, mainBuff, mainBuff.length, image.path.endsWith('.png') ? 'image/png' : 'image/jpeg');
    if (!mainObjInfo || !mainObjInfo.etag) {
      logger.error(`Failed to upload main image to S3. (Path: ${mainPath})`);
      throw new Error('Failed to upload main image');
    }

    // Recreate stream for thumbnail as the previous one has been consumed
    srcImgStream = await s3.getObject(image.path);

    const thumbResizer = sharp()
      .resize(imageProcessorConfig.asServed.thumbnailWidth)
      .jpeg({ mozjpeg: true });

    const thumbBuff = await srcImgStream.pipe(thumbResizer).toBuffer();
    const thumbHash = await cryptoService.getBufferHash(thumbBuff);
    const thumbPath = path.posix.join('as_served', `${thumbHash.substring(0, 12)}${path.extname(image.path)}`);

    const thumbObjInfo = await s3.putObject(thumbPath, thumbBuff, thumbBuff.length, image.path.endsWith('.png') ? 'image/png' : 'image/jpeg');
    if (!thumbObjInfo || !thumbObjInfo.etag) {
      logger.error(`Failed to upload thumbnail image to S3. (Path: ${thumbPath})`);
      throw new Error('Failed to upload thumbnail image');
    }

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
    const image
      = typeof sourceImage === 'string' ? await resolveSourceImage(sourceImage) : sourceImage;

    const fileName = `${randomUUID()}${path.extname(image.path)}`;
    const fileDir = path.posix.join('image_maps', id);
    const fullPath = path.posix.join(fileDir, fileName);

    await fs.ensureDir(path.join(imagesPath, fileDir));

    await sharp(path.join(imagesPath, image.path))
      .resize(imageProcessorConfig.imageMaps.width)
      .jpeg({ mozjpeg: true })
      .toFile(path.join(imagesPath, fullPath));

    return ProcessedImage.create({
      path: fullPath,
      sourceId: image.id,
      purpose: ProcessedImagePurposes.ImageMapBaseImage,
    });
  };

  const createImageMapBaseImageS3 = async (
    id: string,
    sourceImage: SourceImage | string,
  ): Promise<ProcessedImage> => {
    if (!s3.isEnabled()) {
      return createImageMapBaseImage(id, sourceImage);
    }

    const image = typeof sourceImage === 'string' ? await resolveSourceImage(sourceImage) : sourceImage;
    const srcImgStream = await s3.getObject(image.path);

    const resizer = sharp()
      .resize(imageProcessorConfig.imageMaps.width)
      .jpeg({ mozjpeg: true });

    const processedBuff = await srcImgStream.pipe(resizer).toBuffer();
    const processedHash = await cryptoService.getBufferHash(processedBuff);
    const processedPath = path.posix.join('image_maps', `${processedHash.substring(0, 12)}${path.extname(image.path)}`);

    const objInfo = await s3.putObject(processedPath, processedBuff, processedBuff.length, image.path.endsWith('.png') ? 'image/png' : 'image/jpeg');
    if (!objInfo || !objInfo.etag) {
      logger.error(`Failed to upload processed image to S3. (Path: ${processedPath})`);
      throw new Error('Failed to upload processed image');
    }

    return ProcessedImage.create({
      path: processedPath,
      sourceId: image.id,
      purpose: ProcessedImagePurposes.ImageMapBaseImage,
    });
  };

  const createSelectionImage = async (
    id: string,
    sourceImage: SourceImage | string,
    type: SelectionImageType,
  ): Promise<ProcessedImage> => {
    const image
      = typeof sourceImage === 'string' ? await resolveSourceImage(sourceImage) : sourceImage;

    const fileName = `${randomUUID()}${path.extname(image.path)}`;
    const fileDir = path.posix.join(type, id, 'selection');
    const filePath = path.posix.join(fileDir, fileName);

    await fs.ensureDir(path.join(imagesPath, fileDir));

    await sharp(path.join(imagesPath, image.path))
      .resize(
        imageProcessorConfig.optionSelection.width,
        imageProcessorConfig.optionSelection.height,
      )
      .jpeg({ mozjpeg: true })
      .toFile(path.join(imagesPath, filePath));

    return ProcessedImage.create({
      path: filePath,
      sourceId: image.id,
      purpose: ProcessedImagePurposes.SelectionImage,
    });
  };

  const createSelectionImageS3 = async (
    id: string,
    sourceImage: SourceImage | string,
    type: SelectionImageType,
  ): Promise<ProcessedImage> => {
    if (!s3.isEnabled()) {
      return createSelectionImage(id, sourceImage, type);
    }

    const image = typeof sourceImage === 'string' ? await resolveSourceImage(sourceImage) : sourceImage;
    const srcImgStream = await s3.getObject(image.path);

    const resizer = sharp()
      .resize(
        imageProcessorConfig.optionSelection.width,
        imageProcessorConfig.optionSelection.height,
      )
      .jpeg({ mozjpeg: true });

    const selectionBuff = await srcImgStream.pipe(resizer).toBuffer();
    const selectionHash = await cryptoService.getBufferHash(selectionBuff);
    const selectionPath = path.posix.join(type, `${selectionHash.substring(0, 12)}${path.extname(image.path)}`);

    const objInfo = await s3.putObject(selectionPath, selectionBuff, selectionBuff.length, image.path.endsWith('.png') ? 'image/png' : 'image/jpeg');
    if (!objInfo || !objInfo.etag) {
      logger.error(`Failed to upload selection image to S3. (Path: ${selectionPath})`);
      throw new Error('Failed to upload selection image');
    }

    return ProcessedImage.create({
      path: selectionPath,
      sourceId: image.id,
      purpose: ProcessedImagePurposes.SelectionImage,
    });
  };

  const createDrinkScaleBaseImage = async (
    drinkwareSetId: string,
    sourceImage: SourceImage | string,
  ): Promise<ProcessedImage> => {
    const image
      = typeof sourceImage === 'string' ? await resolveSourceImage(sourceImage) : sourceImage;

    const fileName = `${randomUUID()}${path.extname(image.path)}`;
    const fileDir = path.posix.join('drinkware', drinkwareSetId);
    const fullPath = path.posix.join(fileDir, fileName);

    await fs.ensureDir(path.join(imagesPath, fileDir));

    await sharp(path.join(imagesPath, image.path))
      .resize(imageProcessorConfig.drinkScale.width)
      .jpeg({ mozjpeg: true })
      .toFile(path.join(imagesPath, fullPath));

    return ProcessedImage.create({
      path: fullPath,
      sourceId: image.id,
      purpose: ProcessedImagePurposes.DrinkScaleBaseImage,
    });
  };

  const createDrinkScaleBaseImageS3 = async (
    drinkwareSetId: string,
    sourceImage: SourceImage | string,
  ): Promise<ProcessedImage> => {
    if (!s3.isEnabled()) {
      return createDrinkScaleBaseImage(drinkwareSetId, sourceImage);
    }

    const image = typeof sourceImage === 'string' ? await resolveSourceImage(sourceImage) : sourceImage;
    const srcImgStream = await s3.getObject(image.path);

    const resizer = sharp()
      .resize(imageProcessorConfig.drinkScale.width)
      .jpeg({ mozjpeg: true });

    const processedBuff = await srcImgStream.pipe(resizer).toBuffer();
    const processedHash = await cryptoService.getBufferHash(processedBuff);
    const processedPath = path.posix.join('drinkware', `${processedHash.substring(0, 12)}${path.extname(image.path)}`);

    const objInfo = await s3.putObject(processedPath, processedBuff, processedBuff.length, image.path.endsWith('.png') ? 'image/png' : 'image/jpeg');
    if (!objInfo || !objInfo.etag) {
      logger.error(`Failed to upload drink scale base image to S3. (Path: ${processedPath})`);
      throw new Error('Failed to upload drink scale base image');
    }

    return ProcessedImage.create({
      path: processedPath,
      sourceId: image.id,
      purpose: ProcessedImagePurposes.DrinkScaleBaseImage,
    });
  };

  const createFoodThumbnailImage = async (
    foodLocalId: string,
    sourceImage: SourceImage | string,
  ): Promise<ProcessedImage> => {
    const image
      = typeof sourceImage === 'string' ? await resolveSourceImage(sourceImage) : sourceImage;

    const fileName = `${randomUUID()}${path.extname(image.path)}`;
    const fileDir = path.posix.join('food_thumbnails', foodLocalId);
    const fullPath = path.posix.join(fileDir, fileName);

    await fs.ensureDir(path.join(imagesPath, fileDir));

    await sharp(path.join(imagesPath, image.path))
      .resize(imageProcessorConfig.foodThumbnailImage.width)
      .jpeg({ mozjpeg: true })
      .toFile(path.join(imagesPath, fullPath));

    return ProcessedImage.create({
      path: fullPath,
      sourceId: image.id,
      purpose: ProcessedImagePurposes.FoodThumbnailImage,
    });
  };

  const createFoodThumbnailImageS3 = async (
    foodLocalId: string,
    sourceImage: SourceImage | string,
  ): Promise<ProcessedImage> => {
    if (!s3.isEnabled()) {
      return createFoodThumbnailImage(foodLocalId, sourceImage);
    }

    const image = typeof sourceImage === 'string' ? await resolveSourceImage(sourceImage) : sourceImage;
    const srcImgStream = await s3.getObject(image.path);

    const resizer = sharp()
      .resize(imageProcessorConfig.foodThumbnailImage.width)
      .jpeg({ mozjpeg: true });

    const processedBuff = await srcImgStream.pipe(resizer).toBuffer();
    const processedHash = await cryptoService.getBufferHash(processedBuff);
    const processedPath = path.posix.join('food_thumbnails', `${processedHash.substring(0, 12)}${path.extname(image.path)}`);

    const objInfo = await s3.putObject(processedPath, processedBuff, processedBuff.length, image.path.endsWith('.png') ? 'image/png' : 'image/jpeg');
    if (!objInfo || !objInfo.etag) {
      logger.error(`Failed to upload food thumbnail image to S3. (Path: ${processedPath})`);
      throw new Error('Failed to upload food thumbnail image');
    }

    return ProcessedImage.create({
      path: processedPath,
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
    createAsServedImagesS3,
    createImageMapBaseImage,
    createImageMapBaseImageS3,
    createSelectionImage,
    createSelectionImageS3,
    createDrinkScaleBaseImage,
    createDrinkScaleBaseImageS3,
    createFoodThumbnailImage,
    createFoodThumbnailImageS3,
    destroy,
  };
}

export default processedImageService;

export type ProcessedImageService = ReturnType<typeof processedImageService>;
