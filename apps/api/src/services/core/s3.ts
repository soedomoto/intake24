import Stream from 'node:stream';
import * as Minio from 'minio';
import type { IoC } from '@intake24/api/ioc';

export default class S3 {
  private readonly config: IoC['s3Config'];
  private readonly logger;
  public client!: Minio.Client;

  constructor({ s3Config, logger }: Pick<IoC, 's3Config' | 'logger'>) {
    this.config = s3Config;
    this.logger = logger.child({ service: 'S3' });

    if (!this.isEnabled()) {
      this.logger.warn('S3 client is disabled due to missing configuration.');
      return;
    }

    this.client = new Minio.Client({
      endPoint: s3Config.endpoint!,
      port: s3Config.port,
      useSSL: s3Config.useSSL,
      accessKey: s3Config.accessKey,
      secretKey: s3Config.secretKey,
      region: s3Config.region,
      pathStyle: s3Config.pathStyle,
    });

    // TODO: Add bucket existence/permission check on startup and log appropriately.

    this.logger.info(`S3 client has been initialized.`);
  }

  isEnabled(): boolean {
    return this.config.enabled && !!this.config.endpoint && !!this.config.bucketName
      && !!this.config.accessKey && !!this.config.secretKey;
  }

  getBucketName(): string {
    return this.config.bucketName!;
  }

  presignedGetObject(objectName: string, expires: number): Promise<string> {
    return this.client.presignedGetObject(this.getBucketName(), objectName, expires);
  }

  presignedPutObject(objectName: string, expires: number): Promise<string> {
    return this.client.presignedPutObject(this.getBucketName(), objectName, expires);
  }

  getObject(objectName: string) {
    return this.client.getObject(this.getBucketName(), objectName);
  }

  getObjectAsBuffer(objectName: string): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      this.client.getObject(this.getBucketName(), objectName)
        .then((stream: Stream.Readable) => {
          const chunks: Buffer[] = [];
          stream.on('data', (chunk: Buffer) => chunks.push(Buffer.from(chunk)));
          stream.on('end', () => resolve(Buffer.concat(chunks)));
          stream.on('error', (err: Error) => reject(err));
        })
        .catch((err: Error) => reject(err));
    });
  }

  putObject(objectName: string, stream: string | Stream.Readable | Buffer<ArrayBufferLike>, size?: number, contentType?: string) {
    return this.client.putObject(this.getBucketName(), objectName, stream, size, { 'Content-Type': contentType });
  }
}
