import { writeJSON } from '@/utils';
import { Response, Request } from 'express';
import { createJob, uploadFiles } from '@/services';

export async function createJobController(req: Request, res: Response) {
  const uploadedFiles = req.files as Express.Multer.File[] | undefined;
  const clientId = '3333';
  let jobId: string;

  if (!uploadedFiles || uploadedFiles.length === 0) {
    writeJSON<string>(res, 400, 'Files (invoices) are required.');
    return;
  }

  try {
    console.log('Creating job record');
    jobId = await createJob(clientId);
    console.log(`Job record has been created with ID: ${jobId}`);
  } catch (error) {
    console.error('Failed to create new Job record:', error);
    writeJSON<string>(res, 500, `Internal error: Failed to initialize job.`);
    return;
  }

  try {
    const filesCount = await uploadFiles(uploadedFiles, jobId);

    writeJSON<any>(res, 200, {
      message:
        'Successfully initialized job. Files are being processed in a single batch in the background.',
      jobId: jobId,
      filesCount: filesCount,
    });
  } catch (error) {
    console.error('RabbitMQ/Publishing failed:', error);
    writeJSON<string>(
      res,
      500,
      'Internal error: Failed to queue job processing.',
    );
  }
}
