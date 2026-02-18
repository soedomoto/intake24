export type S3Config = {
  enabled: boolean;
  endpoint?: string;
  port?: number;
  useSSL: boolean;
  accessKey?: string;
  secretKey?: string;
  bucketName?: string;
  region?: string;
  pathStyle?: boolean;
};

const s3Config: S3Config = {
  enabled: process.env.S3_ENABLED === 'true' || false,
  endpoint: process.env.S3_ENDPOINT_URL,
  port: Number(process.env.S3_PORT || '9000'),
  useSSL: process.env.S3_USE_SSL === 'true' || true,
  accessKey: process.env.S3_ACCESS_KEY,
  secretKey: process.env.S3_SECRET_KEY,
  bucketName: process.env.S3_BUCKET_NAME,
  region: process.env.S3_REGION,
  pathStyle: process.env.S3_PATH_STYLE === 'true' || true,
};

export default s3Config;
