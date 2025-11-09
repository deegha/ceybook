### 3\. Backend Folder Structure

/financial-automation-backend
├── node_modules/
├── package.tson
├── server.ts # Main entry point for the HTTP API
├── worker-runner.ts # Main entry point for starting all consumer workers
├── .env # Environment variables (API Keys, DB URLs)

├── src/
│ ├── api/ # HTTP API Layer (The Producer)
│ │ ├── controllers/ # Request/Response handling, calls services
│ │ │ └── upload.controller.ts # 1. Saves job, 2. Publishes to MQ
│ │ ├── routes/
│ │ │ └── jobs.routes.ts # POST /api/v1/jobs/upload
│ │ └── middlewares/ # Authentication, Validation
│
│ ├── workers/ # RabbitMQ Consumer Logic (The Consumers)
│ │ ├── DocumentProcessor.ts # Logic for Worker #1 (Doc AI Call)
│ │ ├── CategorizationWorker.ts # Logic for Worker #2 (Gemini Call)
│ │ ├── ReportCalculator.ts # Logic for Worker #3 (P&L Math)
│ │ └── NotificationWorker.ts # Logic for Worker #4 (Email Send)
│
│ ├── services/ # Business Logic Layer (Shared)
│ │ ├── JobService.ts # Contains core logic: createJob(), updateJobStatus()
│ │ ├── FinancialService.ts # Math/Tax logic (called by ReportCalculator)
│
│ ├── models/ # MongoDB Schemas (using Mongoose)
│ │ └── Job.model.ts # Schema: { jobId, clientId, status, rawData, finalReport }
│ │
│ ├── lib/ # Infrastructure & Utility Clients
│ │ ├── mq.client.ts # RabbitMQ connection, publish/subscribe helpers
│ │ ├── mongo.client.ts # MongoDB connection & connection check
│ │ ├── ai.client.ts # Wrapper for Google Doc AI & Gemini APIs
│ │ └── storage.client.ts # Cloud Storage (e.g., AWS S3 or GCP Storage)
│ │
│ └── config/
│ └── index.ts # Configuration loading & validation

```

```
