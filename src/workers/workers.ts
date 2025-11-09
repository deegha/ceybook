import { startGcsWorker } from './processGcsUploadTask';

export function startWorkers() {
  startGcsWorker().catch((err) => {
    console.error('Worker failed to start:', err);
    process.exit(1);
  });
}
