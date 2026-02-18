import { InternalServerError } from '@intake24/api/http/errors';
import { IoC } from '@intake24/api/ioc';
import type { LocaleTranslation } from '@intake24/common/types';
import type {
  AsServedImageEntry,
  AsServedSetEntry,
  AsServedSetListEntry,
  DrinkwareSetListEntry,
  GuideImageEntry,
  GuideImageEntryObject,
  GuideImageListEntry,
  ImageMapEntry,
  ImageMapEntryObject,
  ImageMapListEntry,
} from '@intake24/common/types/http/admin';
import type {
  AsServedImage,
  AsServedSet,
  DrinkwareSet,
  GuideImage,
  ImageMap,
  ImageMapObject,
} from '@intake24/db';

type GuideObjects = { [index: string]: { label: LocaleTranslation; weight: number } };

export function imageResponseCollection(baseUrl: string, ioc?: Pick<IoC, 's3' | 'cache'>) {
  /**
   * As served image entry
   *
   * @param {AsServedImage} item
   * @returns {AsServedImageEntry}
   */
  const asServedImageEntryResponse = (item: AsServedImage): AsServedImageEntry => {
    const { id, image, label, thumbnailImage, weight } = item;

    if (!image || !thumbnailImage) {
      throw new InternalServerError(
        'ImageResponseCollection|asServedImages: not loaded relationships.',
      );
    }

    return {
      id,
      label,
      mainImageUrl: `${baseUrl}/${image.path}`,
      thumbnailUrl: `${baseUrl}/${thumbnailImage.path}`,
      weight,
    };
  };

  /**
   * As served image entry
   *
   * @param {AsServedImage} item
   * @param {number} ttl cache time to live in seconds
   * @returns {Promise<AsServedImageEntry>}
   */
  const asS3ServedImageEntryResponse = async (item: AsServedImage, ttl = 60 * 60): Promise<AsServedImageEntry> => {
    const { id, image, label, thumbnailImage, weight } = item;

    if (!image || !thumbnailImage) {
      throw new InternalServerError(
        'ImageResponseCollection|asServedImages: not loaded relationships.',
      );
    }

    if (ioc?.cache && ioc?.s3 && ioc?.s3?.isEnabled()) {
      return {
        id,
        label,
        mainImageUrl: await ioc?.cache?.remember?.(`image-as-served:main:${image.path}`, ttl, async () => await ioc?.s3?.presignedGetObject?.(image.path, ttl)),
        thumbnailUrl: await ioc?.cache?.remember?.(`image-as-served:thumb:${thumbnailImage.path}`, ttl, async () => await ioc?.s3?.presignedGetObject?.(thumbnailImage.path, ttl)),
        weight,
      };
    }
    else {
      return asServedImageEntryResponse(item);
    }
  };

  /**
   * As served set list entry
   *
   * @param {AsServedSet} item
   * @returns {AsServedSetListEntry}
   */
  const asServedSetListResponse = (item: AsServedSet): AsServedSetListEntry => {
    const { id, description, selectionImage } = item;

    if (!selectionImage) {
      throw new InternalServerError(
        'ImageResponseCollection|asServedSetListResponse: not loaded relationships.',
      );
    }

    return {
      id,
      description,
      imageUrl: `${baseUrl}/${selectionImage.path}`,
    };
  };

  /**
   * As served set list entry
   *
   * @param {AsServedSet} item
   * @returns {AsServedSetListEntry}
   */
  const asS3ServedSetListResponse = async (item: AsServedSet, ttl = 60 * 60): Promise<AsServedSetListEntry> => {
    const { id, description, selectionImage } = item;

    if (!selectionImage) {
      throw new InternalServerError(
        'ImageResponseCollection|asServedSetListResponse: not loaded relationships.',
      );
    }

    if (ioc?.cache && ioc?.s3 && ioc?.s3?.isEnabled()) {
      return {
        id,
        description,
        imageUrl: await ioc?.cache?.remember?.(`image-as-served:selection:${selectionImage.path}`, ttl, async () => await ioc?.s3?.presignedGetObject?.(selectionImage.path, ttl)),
      };
    }
    else {
      return asServedSetListResponse(item);
    }
  };

  /**
   * As served set entry
   *
   * @param {AsServedSet} item
   * @returns {AsServedSetEntry}
   */
  const asServedSetEntryResponse = (item: AsServedSet): AsServedSetEntry => {
    const { id, description, label, asServedImages: images, selectionImage } = item;

    if (!selectionImage || !images) {
      throw new InternalServerError(
        'ImageResponseCollection|asServedSetEntryResponse: not loaded relationships.',
      );
    }

    return {
      id,
      description,
      label,
      selectionImageUrl: `${baseUrl}/${selectionImage.path}`,
      images: images.map(asServedImageEntryResponse),
    };
  };

  /**
   * As served set entry
   *
   * @param {AsServedSet} item
   * @param {number} ttl cache time to live in seconds
   * @returns {Promise<AsServedSetEntry>}
   */
  const asS3ServedSetEntryResponse = async (item: AsServedSet, ttl = 60 * 60): Promise<AsServedSetEntry> => {
    const { id, description, label, asServedImages: images, selectionImage } = item;

    if (!selectionImage || !images) {
      throw new InternalServerError(
        'ImageResponseCollection|asServedSetEntryResponse: not loaded relationships.',
      );
    }

    if (ioc?.cache && ioc?.s3 && ioc?.s3?.isEnabled()) {
      return {
        id,
        description,
        label,
        selectionImageUrl: await ioc?.cache?.remember?.(`image-as-served:selection:${selectionImage.path}`, ttl, async () => await ioc?.s3?.presignedGetObject?.(selectionImage.path, ttl)),
        images: await Promise.all(images.map(image => asS3ServedImageEntryResponse(image, ttl))),
      };
    }
    else {
      return asServedSetEntryResponse(item);
    }
  };

  /**
   * Drinkware set list entry
   *
   * @param {GuideImage} item
   * @returns {DrinkwareSetListEntry}
   */
  const drinkwareListResponse = (item: DrinkwareSet): DrinkwareSetListEntry => {
    const { id, description, imageMap } = item;

    if (!imageMap || !imageMap.baseImage) {
      throw new InternalServerError(
        'ImageResponseCollection|drinkwareListResponse: not loaded relationships.',
      );
    }

    return {
      id,
      description,
      imageUrl: `${baseUrl}/${imageMap.baseImage.path}`,
    };
  };

  /**
   * Drinkware set list entry
   *
   * @param {GuideImage} item
   * @param {number} ttl cache time to live in seconds
   * @returns {Promise<DrinkwareSetListEntry>}
   */
  const s3DrinkwareListResponse = async (item: DrinkwareSet, ttl = 60 * 60): Promise<DrinkwareSetListEntry> => {
    const { id, description, imageMap } = item;

    if (!imageMap || !imageMap.baseImage) {
      throw new InternalServerError(
        'ImageResponseCollection|drinkwareListResponse: not loaded relationships.',
      );
    }

    if (ioc?.cache && ioc?.s3 && ioc?.s3?.isEnabled() && imageMap?.baseImage?.path) {
      return {
        id,
        description,
        imageUrl: await ioc?.cache?.remember?.(`image-drinkware:base:${imageMap.baseImage.path}`, ttl, async () => await ioc?.s3?.presignedGetObject?.(imageMap?.baseImage?.path || '', ttl)),
      };
    }
    else {
      return drinkwareListResponse(item);
    }
  };

  /**
   * Helper to map image map objects
   *
   * @param {ImageMapObject[]} objects
   * @returns {ImageMapEntryObject[]}
   */
  const mapObjects = (objects: ImageMapObject[]): ImageMapEntryObject[] =>
    objects.map((object) => {
      const { id, description, label, outlineCoordinates, navigationIndex } = object;

      return { id, description, label, outlineCoordinates, navigationIndex };
    });

  /**
   * Helper to map guide image objects
   *
   * @param {ImageMapObject[]} mapObjects
   * @param {GuideObjects} guideObjects
   * @returns {GuideImageEntryObject[]}
   */
  const guideObjects = (
    mapObjects: ImageMapObject[],
    guideObjects: GuideObjects,
  ): GuideImageEntryObject[] =>
    mapObjects.map((object) => {
      const { id, description, outlineCoordinates, navigationIndex } = object;
      const { label, weight } = guideObjects[id];

      return { id, description, outlineCoordinates, label, weight, navigationIndex };
    });

  /**
   * Guide image list entry
   *
   * @param {GuideImage} item
   * @returns {GuideImageListEntry}
   */
  const guideListResponse = (item: GuideImage): GuideImageListEntry => {
    const { id, description, selectionImage } = item;

    if (!selectionImage) {
      throw new InternalServerError(
        'ImageResponseCollection|guideListResponse: not loaded relationships.',
      );
    }

    return {
      id,
      description,
      imageUrl: `${baseUrl}/${selectionImage.path}`,
    };
  };

  /**
   * Guide image list entry
   *
   * @param {GuideImage} item
   * @param {number} ttl cache time to live in seconds
   * @returns {Promise<GuideImageListEntry>}
   */
  const s3GuideListResponse = async (item: GuideImage, ttl = 60 * 60): Promise<GuideImageListEntry> => {
    const { id, description, selectionImage } = item;

    if (!selectionImage) {
      throw new InternalServerError(
        'ImageResponseCollection|guideListResponse: not loaded relationships.',
      );
    }

    if (ioc?.cache && ioc?.s3 && ioc?.s3?.isEnabled()) {
      return {
        id,
        description,
        imageUrl: await ioc?.cache?.remember?.(`image-guide:selection:${selectionImage.path}`, ttl, async () => await ioc?.s3?.presignedGetObject?.(selectionImage.path, ttl)),
      };
    }
    else {
      return guideListResponse(item);
    }
  };

  /**
   * Guide image entry
   *
   * @param {GuideImage} item
   * @returns {GuideImageEntry}
   */
  const guideEntryResponse = (item: GuideImage): GuideImageEntry => {
    const { id, description, label, imageMapId, imageMap, objects: guideImageObjects } = item;

    if (!imageMap || !guideImageObjects) {
      throw new InternalServerError(
        'ImageResponseCollection|guideEntryResponse: not loaded relationships.',
      );
    }

    const { baseImage, objects: imageMapObjects } = imageMap;

    if (!baseImage || !imageMapObjects) {
      throw new InternalServerError(
        'ImageResponseCollection|guideEntryResponse: not loaded relationships.',
      );
    }

    const objects = guideImageObjects.reduce<GuideObjects>(
      (acc, { imageMapObjectId, label, weight }) => {
        acc[imageMapObjectId] = { label, weight };
        return acc;
      },
      {},
    );

    return {
      id,
      description,
      label,
      imageMapId,
      baseImageUrl: `${baseUrl}/${baseImage.path}`,
      objects: guideObjects(imageMapObjects, objects),
    };
  };

  /**
   * Guide image entry
   *
   * @param {GuideImage} item
   * @param {number} ttl cache time to live in seconds
   * @returns {Promise<GuideImageEntry>}
   */
  const s3GuideEntryResponse = async (item: GuideImage, ttl = 60 * 60): Promise<GuideImageEntry> => {
    const { id, description, label, imageMapId, imageMap, objects: guideImageObjects } = item;

    if (!imageMap || !guideImageObjects) {
      throw new InternalServerError(
        'ImageResponseCollection|guideEntryResponse: not loaded relationships.',
      );
    }

    const { baseImage, objects: imageMapObjects } = imageMap;

    if (!baseImage || !imageMapObjects) {
      throw new InternalServerError(
        'ImageResponseCollection|guideEntryResponse: not loaded relationships.',
      );
    }

    const objects = guideImageObjects.reduce<GuideObjects>(
      (acc, { imageMapObjectId, label, weight }) => {
        acc[imageMapObjectId] = { label, weight };
        return acc;
      },
      {},
    );

    if (ioc?.cache && ioc?.s3 && ioc?.s3?.isEnabled()) {
      return {
        id,
        description,
        label,
        imageMapId,
        baseImageUrl: await ioc?.cache?.remember?.(`image-guide:base:${baseImage.path}`, ttl, async () => await ioc?.s3?.presignedGetObject?.(baseImage.path, ttl)),
        objects: guideObjects(imageMapObjects, objects),
      };
    }
    else {
      return guideEntryResponse(item);
    }
  };

  /**
   * Image map list entry
   *
   * @param {ImageMap} item
   * @returns {ImageMapListEntry}
   */
  const mapListResponse = (item: ImageMap): ImageMapListEntry => {
    const { id, description, baseImage } = item;

    if (!baseImage) {
      throw new InternalServerError(
        'ImageResponseCollection|mapListResponse: not loaded relationships.',
      );
    }

    return {
      id,
      description,
      imageUrl: `${baseUrl}/${baseImage.path}`,
    };
  };

  /**
   * Image map list entry
   *
   * @param {ImageMap} item
   * @param {number} ttl cache time to live in seconds
   * @returns {Promise<ImageMapListEntry>}
   */
  const s3MapListResponse = async (item: ImageMap, ttl = 60 * 60): Promise<ImageMapListEntry> => {
    const { id, description, baseImage } = item;

    if (!baseImage) {
      throw new InternalServerError(
        'ImageResponseCollection|mapListResponse: not loaded relationships.',
      );
    }

    if (ioc?.cache && ioc?.s3 && ioc?.s3?.isEnabled()) {
      return {
        id,
        description,
        imageUrl: await ioc?.cache?.remember?.(`image-map:base:${baseImage.path}`, ttl, async () => await ioc?.s3?.presignedGetObject?.(baseImage.path, ttl)),
      };
    }
    else {
      return mapListResponse(item);
    }
  };

  /**
   * Image map entry
   *
   * @param {ImageMap} item
   * @returns {ImageMapEntry}
   */
  const mapEntryResponse = (item: ImageMap): ImageMapEntry => {
    const { id, description, label, baseImage, objects } = item;

    if (!baseImage || !objects) {
      throw new InternalServerError(
        'ImageResponseCollection|mapEntryResponse: not loaded relationships.',
      );
    }

    return {
      id,
      description,
      label,
      baseImageUrl: `${baseUrl}/${baseImage.path}`,
      objects: mapObjects(objects),
    };
  };

  /**
   * Image map entry
   *
   * @param {ImageMap} item
   * @param {number} ttl cache time to live in seconds
   * @returns {Promise<ImageMapEntry>}
   */
  const s3MapEntryResponse = async (item: ImageMap, ttl = 60 * 60): Promise<ImageMapEntry> => {
    const { id, description, label, baseImage, objects } = item;

    if (!baseImage || !objects) {
      throw new InternalServerError(
        'ImageResponseCollection|mapEntryResponse: not loaded relationships.',
      );
    }

    if (ioc?.cache && ioc?.s3 && ioc?.s3?.isEnabled()) {
      return {
        id,
        description,
        label,
        baseImageUrl: await ioc?.cache?.remember?.(`image-map:base:${baseImage.path}`, ttl, async () => await ioc?.s3?.presignedGetObject?.(baseImage.path, ttl)),
        objects: mapObjects(objects),
      };
    }
    else {
      return mapEntryResponse(item);
    }
  };

  return {
    asS3ServedImageEntryResponse,
    asServedImageEntryResponse,
    asS3ServedSetListResponse,
    asServedSetListResponse,
    asS3ServedSetEntryResponse,
    asServedSetEntryResponse,
    s3GuideListResponse,
    guideListResponse,
    s3GuideEntryResponse,
    guideEntryResponse,
    s3DrinkwareListResponse,
    drinkwareListResponse,
    s3MapListResponse,
    mapListResponse,
    s3MapEntryResponse,
    mapEntryResponse,
  };
}

export type ImageResponseCollection = ReturnType<typeof imageResponseCollection>;
