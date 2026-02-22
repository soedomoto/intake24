import { InternalServerError } from '@intake24/api/http/errors';
import { IoC } from '@intake24/api/ioc';
import type {
  GuideImageResponse,
  ImageMapObjectResponse,
  ImageMapResponse,
} from '@intake24/common/types/http';
import type { GuideImage, ImageMap, ImageMapObject } from '@intake24/db';

export function imageMapsResponse({ imagesBaseUrl: baseUrl, s3, cache }: Pick<IoC, 'imagesBaseUrl' | 's3' | 'cache'>) {
  /**
   * Response for image map objects
   *
   * @param {ImageMapObject} item
   * @returns {ImageMapObjectResponse}
   */
  const objectResponse = (item: ImageMapObject): ImageMapObjectResponse => {
    const { id, description, label, navigationIndex, outlineCoordinates } = item;

    return {
      id,
      description,
      label,
      navigationIndex,
      outlineCoordinates,
    };
  };

  /**
   * Response for image map
   *
   * @param {ImageMap} item
   * @returns {ImageMapResponse}
   */
  const imageResponse = async (item: ImageMap, ttl = 3600): Promise<ImageMapResponse> => {
    const { id, description, label, baseImage, objects } = item;

    if (!baseImage || !objects)
      throw new InternalServerError('ImageMapResponse: not loaded relationships.');

    if (cache && s3 && s3.isEnabled()) {
      return {
        id,
        description,
        label,
        baseImageUrl: await cache?.remember?.(`image-map:base:${baseImage.path}`, ttl, async () => await s3?.presignedGetObject?.(baseImage.path, ttl)),
        objects: objects.map(objectResponse),
      };
    }

    return {
      id,
      description,
      label,
      baseImageUrl: `${baseUrl}/${baseImage.path}`,
      objects: objects.map(objectResponse),
    };
  };

  /**
   * Response for guide image
   *
   * @param {GuideImage} item
   * @returns {GuideImageResponse}
   */
  const guideResponse = async (item: GuideImage, ttl = 3600): Promise<GuideImageResponse> => {
    const { id, description, label, imageMap, objects } = item;

    if (!imageMap || !objects)
      throw new InternalServerError('GuideImageResponse: not loaded relationships.');

    return {
      id,
      description,
      label,
      imageMap: await imageResponse(imageMap, ttl),
      objects: objects.reduce<GuideImageResponse['objects']>(
        (acc, { imageMapObjectId, label, weight }) => {
          acc[imageMapObjectId] = { label, weight };
          return acc;
        },
        {},
      ),
    };
  };

  return { guideResponse, imageResponse, objectResponse };
}

export default imageMapsResponse;

export type ImageMapsResponse = ReturnType<typeof imageMapsResponse>;
