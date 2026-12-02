import {
    PutObjectCommand,
    DeleteObjectCommand,
    ObjectCannedACL,
} from '@aws-sdk/client-s3';
import { config } from '../../constants/config/env';
import { getS3Client } from '../../constants/config/awsConfig';
import crypto from 'crypto';
import sharp from 'sharp';
import heicConvert from 'heic-convert';

const bucketName = config.AWS_BUCKET_NAME!;

export const uploadImageBufferToS3 = async (
    fileName: string,
    buffer: Buffer,
    quality: number = 80
): Promise<string> => {
    const randomName = crypto.randomBytes(16).toString('hex');
    const key = `${randomName}.webp`;

    // Check if buffer is HEIF/HEIC format and convert
    let processedBuffer = buffer;
    const isHeif = fileName.toLowerCase().endsWith('.heif') || 
                   fileName.toLowerCase().endsWith('.heic');
    
    if (isHeif) {
        try {
            const outputBuffer = await heicConvert({
                buffer: new Uint8Array(buffer) as any,
                format: 'PNG',
                quality: 1
            }) as ArrayBuffer;
            processedBuffer = Buffer.from(new Uint8Array(outputBuffer));
        } catch (heicError) {
            console.error('HEIC conversion error:', heicError);
            throw new Error('Failed to convert HEIC/HEIF image');
        }
    }

    // Convert image to WebP format
    const webpBuffer = await sharp(processedBuffer).webp({ quality }).toBuffer();

    const uploadParams = {
        Bucket: bucketName,
        Key: key,
        Body: webpBuffer,
        ContentType: 'image/webp',
    };

    try {
        await getS3Client().send(new PutObjectCommand(uploadParams));
        return `https://${bucketName}.s3.${config.AWS_REGION}.amazonaws.com/${key}`;
    } catch (error) {
        throw new Error(`Failed to upload file to S3. ${error}`);
    }
};
