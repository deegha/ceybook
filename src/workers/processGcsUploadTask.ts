import { RabbitMQClient, DOCUMENT_UPLOAD_QUEUE } from '@/lib/';
import { uploadFile } from '@/lib';
import { JobModel } from '@/models/job.model';
import * as fs from 'fs/promises';
import * as path from 'path';

interface FileMetadata {
  fileName: string;
  mimeType: string;
  filePath: string;
  size: number;
}

interface GcsUploadTask {
  jobId: string;
  fileMetadataArray: FileMetadata[];
}

interface UploadedFile {
  fileName: string;
  mimeType: string;
  filePath: string;
}

async function processGcsUploadTask(task: GcsUploadTask): Promise<void> {
  const { jobId, fileMetadataArray } = task;
  const uploadedFiles: UploadedFile[] = [];
  const filesToCleanUp: string[] = [];

  console.log(
    `[Worker] Starting batch upload for Job ID ${jobId}. Total files: ${fileMetadataArray.length}`,
  );

  let success = true;

  for (const fileMetadata of fileMetadataArray) {
    const { fileName, mimeType, filePath } = fileMetadata;
    const tempFilePath = path.resolve(filePath);
    filesToCleanUp.push(tempFilePath);
    let gcsFilePath: string | undefined;

    console.log(`[Worker] Processing file ${fileName} for Job ID ${jobId}...`);

    try {
      const buffer = await fs.readFile(tempFilePath);
      console.log(`[Worker] Read temp file: ${tempFilePath}`);

      const gcsName = `${jobId}/${Date.now()}_${fileName.replace(/\s/g, '_')}`;
      gcsFilePath = await uploadFile(buffer, gcsName, mimeType);
      console.log(
        `[Worker] Uploaded file ${fileName} to GCS path: ${gcsFilePath}`,
      );

      uploadedFiles.push({
        fileName: fileName,
        mimeType: mimeType,
        filePath: gcsFilePath,
      });
    } catch (error) {
      const err = error as NodeJS.ErrnoException;
      success = false;

      if (err.code === 'ENOENT') {
        console.error(
          `[Worker] ⚠️ Permanent Failure for Job ${jobId} file ${fileName}: File not found at ${tempFilePath}. Skipping file.`,
        );
      } else {
        console.error(
          `[Worker] ❌ Failed to upload file ${fileName} for Job ${jobId} (Retryable Error). Stopping job process:`,
          err,
        );
        break;
      }
    }
  }

  if (success && uploadedFiles.length > 0) {
    try {
      const updateResult = await JobModel.updateOne(
        { _id: jobId },
        {
          $set: {
            uploadedFiles: uploadedFiles,
            status: 'UPLOADED_DOCS',
          },
        },
      );

      if (updateResult.modifiedCount === 0) {
        console.warn(
          `[Worker] Job ${jobId} not found or not updated after GCS batch upload.`,
        );
      } else {
        console.log(
          `[Worker] ✅ Successfully processed and updated Job ID ${jobId} with ${uploadedFiles.length} files.`,
        );
      }
    } catch (dbError) {
      console.error(
        `[Worker] ❌ Failed to update MongoDB for Job ${jobId} after successful uploads:`,
        dbError,
      );
      success = false;
    }
  } else if (!success) {
    console.error(
      `[Worker] ❌ Job ${jobId} failed to process completely. Check logs for details.`,
    );
  }

  for (const tempFilePath of filesToCleanUp) {
    try {
      await fs.unlink(tempFilePath);
      console.log(`[Worker] Cleaned up temp file: ${tempFilePath}`);
    } catch (cleanupError) {
      const err = cleanupError as NodeJS.ErrnoException;
      if (err.code !== 'ENOENT') {
        console.error(
          `[Worker] ❌ Failed to clean up temp file ${tempFilePath}:`,
          err,
        );
      }
    }
  }
}

export async function startGcsWorker() {
  const rabbitClient = RabbitMQClient.getInstance();
  await rabbitClient.connect();

  await rabbitClient.consume(DOCUMENT_UPLOAD_QUEUE, async (task: any) => {
    await processGcsUploadTask(task as GcsUploadTask);
  });
}
