import { connectDB } from '@/lib';
import { JobModel } from '@/models/job.model';

export async function createJob(clientId: string) {
  try {
    console.log('Creating job record');
    await connectDB();
    const initialJobData = {
      clientId,
      status: 'PENDING',
    };
    const newJob = await JobModel.create(initialJobData);
    const jobId = newJob._id.toString() as string;
    console.log(`Job record has been created with ID: ${jobId}`);

    return jobId;
  } catch (error) {
    throw new Error(`Failed to create new Job record:${error}`);
  }
}
