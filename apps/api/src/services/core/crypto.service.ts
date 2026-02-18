import { createHash } from 'node:crypto';
import Stream from 'node:stream';
import fs from 'fs-extra';

function cryptoService() {
  async function getFileHash(filePath: string, algorithm = 'sha256'): Promise<string> {
    try {
      const hash = createHash(algorithm);
      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(hash);
      return new Promise((resolve, reject) => {
        hash.on('finish', () => {
          resolve(hash.digest('hex'));
        });
        hash.on('error', reject);
      });
    }
    catch (error) {
      console.error('Error calculating hash:', error);
      throw error;
    }
  };

  async function getStreamHash(stream: Stream.Readable, algorithm = 'sha256'): Promise<string> {
    try {
      const hash = createHash(algorithm);
      stream.pipe(hash);
      return new Promise((resolve, reject) => {
        hash.on('finish', () => {
          resolve(hash.digest('hex'));
        });
        hash.on('error', reject);
      });
    }
    catch (error) {
      console.error('Error calculating hash:', error);
      throw error;
    }
  };

  async function getBufferHash(buffer: Buffer, algorithm = 'sha256'): Promise<string> {
    try {
      const hash = createHash(algorithm);
      hash.update(buffer);
      return hash.digest('hex');
    }
    catch (error) {
      console.error('Error calculating hash:', error);
      throw error;
    }
  }

  return {
    getFileHash,
    getBufferHash,
    getStreamHash,
  };
}

export default cryptoService;

export type CryptoService = ReturnType<typeof cryptoService>;
