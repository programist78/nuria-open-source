import { S3Client } from '@aws-sdk/client-s3';
import { config } from './env';

let client: S3Client | undefined;

export function getS3Client() {
    const { AWS_REGION: region, AWS_ACCESS_KEY_ID: accessKeyId, AWS_SECRET_ACCESS_KEY: secretAccessKey, AWS_BUCKET_NAME: bucket } = config;
    if (!region || !accessKeyId || !secretAccessKey || !bucket) {
        throw new Error('S3 image storage is not configured');
    }
    client ??= new S3Client({ region, credentials: { accessKeyId, secretAccessKey } });
    return client;
}
