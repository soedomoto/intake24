import { InternalServerError } from '@intake24/api/http/errors';
import { IoC } from '@intake24/api/ioc';
import type { AsServedImageResponse, AsServedSetResponse } from '@intake24/common/types/http';
import type { AsServedImage, AsServedSet } from '@intake24/db';

export function asServedResponse({ imagesBaseUrl: baseUrl, s3, cache }: Pick<IoC, 'imagesBaseUrl' | 's3' | 'cache'>) {
  const imageResponse = async (item: AsServedImage, ttl = 3600): Promise<AsServedImageResponse> => {
    const { image, label, thumbnailImage, weight } = item;

    if (!image || !thumbnailImage)
      throw new InternalServerError('AsServedImageResponse: not loaded relationships.');

    if (cache && s3 && s3.isEnabled()) {
      return {
        label,
        mainImageUrl: await cache?.remember?.(`image-as-served:main:${image.path}`, ttl, async () => await s3?.presignedGetObject?.(image.path, ttl)),
        thumbnailUrl: await cache?.remember?.(`image-as-served:thumb:${thumbnailImage.path}`, ttl, async () => await s3?.presignedGetObject?.(thumbnailImage.path, ttl)),
        weight,
      };
    }

    return {
      label,
      mainImageUrl: `${baseUrl}/${image.path}`,
      thumbnailUrl: `${baseUrl}/${thumbnailImage.path}`,
      weight,
    };
  };

  const setResponse = async (item: AsServedSet, ttl = 3600): Promise<AsServedSetResponse> => {
    const { id, description, label, selectionImage, asServedImages } = item;

    if (!selectionImage || !asServedImages)
      throw new InternalServerError('AsServedSetResponse: not loaded relationships.');

    if (cache && s3 && s3.isEnabled()) {
      return {
        id,
        description,
        label,
        selectionImageUrl: await cache?.remember?.(`image-as-served:selection:${selectionImage.path}`, ttl, async () => await s3?.presignedGetObject?.(selectionImage.path, ttl)),
        images: await Promise.all(asServedImages.map(img => imageResponse(img, ttl))),
      };
    }

    return {
      id,
      description,
      label,
      selectionImageUrl: `${baseUrl}/${selectionImage.path}`,
      images: await Promise.all(asServedImages.map(imageResponse)),
    };
  };

  return { imageResponse, setResponse };
}

export default asServedResponse;

export type AsServedResponse = ReturnType<typeof asServedResponse>;
