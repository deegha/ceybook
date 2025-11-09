import { DOCUMENT_UPLOAD_QUEUE, RabbitMQClient } from '@/lib';

export async function uploadFiles(
  uploadedFiles: Express.Multer.File[],
  jobId: string,
) {
  const fileMetadataArray = uploadedFiles.map((file) => ({
    fileName: file.originalname,
    mimeType: file.mimetype,
    filePath: file.path,
    size: file.size,
  }));

  const gcsUploadTask = {
    jobId: jobId,
    fileMetadataArray: fileMetadataArray,
  };

  const rabbitClient = RabbitMQClient.getInstance();

  try {
    console.log('initializing rabbit MQ');
    await rabbitClient.connect();

    console.log(
      `publishing single batch task for ${fileMetadataArray.length} files`,
    );

    await rabbitClient.publish(DOCUMENT_UPLOAD_QUEUE, gcsUploadTask);

    return uploadedFiles.length;
  } catch (error) {
    throw new Error(`RabbitMQ/Publishing failed: ${error}`);
  }
}
