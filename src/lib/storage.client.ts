import { Storage, File } from '@google-cloud/storage';

const GCS_BUCKET_NAME: string = process.env.GCS_BUCKET_NAME || 'ceybook-bucket';

const storage = new Storage();
const bucket = storage.bucket(GCS_BUCKET_NAME);

export const uploadFile = async (
  buffer: Buffer,
  fileName: string,
  mimeType: string,
): Promise<string> => {
  const file = bucket.file(fileName);

  await file.save(buffer, {
    metadata: {
      contentType: mimeType,
    },
  });

  return `gs://${GCS_BUCKET_NAME}/${fileName}`;
};

export const downloadFile = async (filePath: string): Promise<Buffer> => {
  try {
    const url = new URL(filePath);
    const fileName = url.pathname.substring(1);

    const file: File = bucket.file(fileName);
    const [buffer] = await file.download();

    return buffer;
  } catch (error) {
    console.error(`Storage Error: Failed to download file from ${filePath}`);
    throw new Error('Storage client failed to download file.');
  }
};

export const deleteFile = async (filePath: string): Promise<void> => {
  try {
    const url = new URL(filePath);
    const fileName = url.pathname.substring(1);

    await bucket.file(fileName).delete();
  } catch (error) {
    console.error(`Storage Error: Failed to delete file from ${filePath}`);
    throw new Error('Storage client failed to delete file.');
  }
};
