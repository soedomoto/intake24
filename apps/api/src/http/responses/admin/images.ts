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

export function imageResponseCollection(baseUrl: string, ioc?: Pick<IoC, 's3' | 'cache' | 'imageStoreService'>) {
  /**
   * As served image entry
   *
   * @param {AsServedImage} item
   * @param {number} ttl cache time to live in seconds
   * @returns {Promise<AsServedImageEntry>}
   */
  const asServedImageEntryResponse = async (item: AsServedImage, ttl = 3600): Promise<AsServedImageEntry> => {
    const { id, image, label, thumbnailImage, weight } = item;

    if (!image || !thumbnailImage) {
      throw new InternalServerError(
        'ImageResponseCollection|asServedImages: not loaded relationships.',
      );
    }

    return {
      id,
      label,
      mainImageUrl: await ioc?.imageStoreService?.getImageUrl(image.path, 'as_served', 'main', ttl) || `${baseUrl}/${image.path}`,
      thumbnailUrl: await ioc?.imageStoreService?.getImageUrl(thumbnailImage.path, 'as_served', 'thumbnail', ttl) || `${baseUrl}/${thumbnailImage.path}`,
      weight,
    };
  };

  /**
   * As served set list entry
   *
   * @param {AsServedSet} item
   * @returns {AsServedSetListEntry}
   */
  const asServedSetListResponse = async (item: AsServedSet, ttl = 3600): Promise<AsServedSetListEntry> => {
    const { id, description, selectionImage } = item;

    if (!selectionImage) {
      throw new InternalServerError(
        'ImageResponseCollection|asServedSetListResponse: not loaded relationships.',
      );
    }

    return {
      id,
      description,
      imageUrl: await ioc?.imageStoreService?.getImageUrl(selectionImage.path, 'as_served', 'selection', ttl) || `${baseUrl}/${selectionImage.path}`,
    };
  };

  /**
   * As served set entry
   *
   * @param {AsServedSet} item
   * @param {number} ttl cache time to live in seconds
   * @returns {Promise<AsServedSetEntry>}
   */
  const asServedSetEntryResponse = async (item: AsServedSet, ttl = 3600): Promise<AsServedSetEntry> => {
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
      selectionImageUrl: await ioc?.imageStoreService?.getImageUrl(selectionImage.path, 'as_served', 'selection', ttl) || `${baseUrl}/${selectionImage.path}`,
      images: await Promise.all(images.map(image => asServedImageEntryResponse(image, ttl))),
    };
  };

  /**
   * Drinkware set list entry
   *
   * @param {GuideImage} item
   * @param {number} ttl cache time to live in seconds
   * @returns {Promise<DrinkwareSetListEntry>}
   */
  const drinkwareListResponse = async (item: DrinkwareSet, ttl = 3600): Promise<DrinkwareSetListEntry> => {
    const { id, description, imageMap } = item;

    if (!imageMap || !imageMap.baseImage) {
      throw new InternalServerError(
        'ImageResponseCollection|drinkwareListResponse: not loaded relationships.',
      );
    }

    return {
      id,
      description,
      imageUrl: await ioc?.imageStoreService?.getImageUrl(imageMap.baseImage.path, 'drink_scale', 'main', ttl) || `${baseUrl}/${imageMap.baseImage.path}`,
    };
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
   * @param {number} ttl cache time to live in seconds
   * @returns {Promise<GuideImageListEntry>}
   */
  const guideListResponse = async (item: GuideImage, ttl = 3600): Promise<GuideImageListEntry> => {
    const { id, description, selectionImage } = item;

    if (!selectionImage) {
      throw new InternalServerError(
        'ImageResponseCollection|guideListResponse: not loaded relationships.',
      );
    }

    return {
      id,
      description,
      imageUrl: await ioc?.imageStoreService?.getImageUrl(selectionImage.path, 'guide', 'selection', ttl) || `${baseUrl}/${selectionImage.path}`,
    };
  };

  /**
   * Guide image entry
   *
   * @param {GuideImage} item
   * @param {number} ttl cache time to live in seconds
   * @returns {Promise<GuideImageEntry>}
   */
  const guideEntryResponse = async (item: GuideImage, ttl = 3600): Promise<GuideImageEntry> => {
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
      baseImageUrl: await ioc?.imageStoreService?.getImageUrl(baseImage.path, 'guide', 'main', ttl) || `${baseUrl}/${baseImage.path}`,
      objects: guideObjects(imageMapObjects, objects),
    };
  };

  /**
   * Image map list entry
   *
   * @param {ImageMap} item
   * @param {number} ttl cache time to live in seconds
   * @returns {Promise<ImageMapListEntry>}
   */
  const mapListResponse = async (item: ImageMap, ttl = 3600): Promise<ImageMapListEntry> => {
    const { id, description, baseImage } = item;

    if (!baseImage) {
      throw new InternalServerError(
        'ImageResponseCollection|mapListResponse: not loaded relationships.',
      );
    }

    return {
      id,
      description,
      imageUrl: await ioc?.imageStoreService?.getImageUrl(baseImage.path, 'image_maps', 'main', ttl) || `${baseUrl}/${baseImage.path}`,
    };
  };

  /**
   * Image map entry
   *
   * @param {ImageMap} item
   * @param {number} ttl cache time to live in seconds
   * @returns {Promise<ImageMapEntry>}
   */
  const mapEntryResponse = async (item: ImageMap, ttl = 3600): Promise<ImageMapEntry> => {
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
      baseImageUrl: await ioc?.imageStoreService?.getImageUrl(baseImage.path, 'image_maps', 'main', ttl) || `${baseUrl}/${baseImage.path}`,
      objects: mapObjects(objects),
    };
  };

  return {
    asServedImageEntryResponse,
    asServedSetListResponse,
    asServedSetEntryResponse,
    guideListResponse,
    guideEntryResponse,
    drinkwareListResponse,
    mapListResponse,
    mapEntryResponse,
  };
}

export type ImageResponseCollection = ReturnType<typeof imageResponseCollection>;
