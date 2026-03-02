import nodePath from 'node:path';
import Stream from 'node:stream';
import fs from 'fs-extra';
import sharp from 'sharp';
import { IoC } from '@intake24/api/ioc';
import { SourceImageType } from '@intake24/common/types/http/admin/source-images';
import { SelectionImageType } from '../admin';

function imageStoreService({ fsConfig, cache, s3, logger, cryptoService }: Pick<IoC, 'fsConfig' | 'cache' | 's3' | 'logger' | 'cryptoService'>) {
  const { images: imagesPath } = fsConfig.local;

  const compressor = ({ width, height, quality = 85 }: { width: number; height?: number; quality?: number }, input?: sharp.SharpInput | sharp.SharpInput[] | undefined) => {
    return sharp(input)
      .resize({ width, height })
      .jpeg({ quality, mozjpeg: true })
      .toFormat('jpeg');
  };

  const getImageUrl = async (path: string, type: SourceImageType | SelectionImageType, subtype: 'selection' | 'main' | 'thumbnail' | 'overlay', ttl = 3600) => {
    if (s3?.isEnabled?.()) {
      return await cache?.remember?.(`${type}:${subtype}:${path}` as any, ttl, async () => await s3?.presignedGetObject?.(path, ttl));
    }

    return `${imagesPath}/${path}`;
  };

  const uploadFromBuffer = async (buffer: Buffer<ArrayBufferLike>, category: 'source' | 'processed', type: SourceImageType | SelectionImageType, { width, height, quality }: { width: number; height?: number; quality?: number }) => {
    buffer = await compressor({ width, height, quality }, buffer).toBuffer();

    if (category === 'source') {
      type = nodePath.posix.join('source', type) as SourceImageType;
    }

    // Avoid image duplication by using content hash as filename
    // And store it in a flat structure
    // It may deprecate category and type based subfolders in the future
    const hash = await cryptoService.getBufferHash(buffer);
    const path = `${hash}.jpg`;

    if (s3?.isEnabled?.()) {
      const sourceS3Info = await s3.putObject(path, buffer, buffer.length, 'image/jpeg');
      if (!sourceS3Info || !sourceS3Info.etag) {
        logger.error(`Failed to upload ${category} image to S3. (Path: ${path})`);
        throw new Error(`Failed to upload ${category} image`);
      }
    }
    else {
      try {
        await fs.writeFile(nodePath.join(imagesPath, path), buffer);
      }
      catch (err) {
        logger.error(`Failed to upload ${category} image to local storage. (Path: ${path})`, { error: err });
        throw new Error(`Failed to upload ${category} image`);
      }
    };

    return { path, buffer };
  };

  const downloadAsBuffer = async (path: string): Promise<Buffer> => {
    if (s3?.isEnabled?.()) {
      return s3.getObjectAsBuffer(path);
    }

    return fs.readFile(nodePath.join(imagesPath, path));
  };

  const uploadFromStream = async (stream: Stream.Readable, category: 'source' | 'processed', type: SourceImageType | SelectionImageType, { width, height, quality }: { width: number; height?: number; quality?: number }) => {
    // Convert stream to buffer
    const chunks: Buffer[] = await new Promise((resolve, reject) => {
      const data: Buffer[] = [];
      stream.on('data', chunk => data.push(chunk));
      stream.on('end', () => resolve(data));
      stream.on('error', err => reject(err));
    });

    const buffer = Buffer.concat(chunks);

    return uploadFromBuffer(buffer, category, type, { width, height, quality });
  };

  const uploadFromS3 = async (path: string, category: 'source' | 'processed', type: SourceImageType | SelectionImageType, { width, height, quality }: { width: number; height?: number; quality?: number }) => {
    if (s3?.isEnabled?.()) {
      const stream = await s3.getObject(path);
      return uploadFromStream(stream, category, type, { width, height, quality });
    }

    throw new Error('S3 is not enabled');
  };

  const uploadFromFile = async (path: string, category: 'source' | 'processed', type: SourceImageType | SelectionImageType, { width, height, quality }: { width: number; height?: number; quality?: number }) => {
    const buffer = await fs.readFile(path);
    return uploadFromBuffer(buffer, category, type, { width, height, quality });
  };

  return {
    compressor,
    getImageUrl,
    uploadFromS3,
    uploadFromFile,
    uploadFromStream,
    uploadFromBuffer,
    downloadAsBuffer,
  };
};

export default imageStoreService;

export type ImageStoreService = ReturnType<typeof imageStoreService>;
