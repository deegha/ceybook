import mongoose, { Schema, model } from 'mongoose';
import {
  JobStatus,
  FileMetadata,
  ExtractedInvoiceData,
  ExtractedStatementData,
  TransactionRecord,
} from '@/types/job';

export interface JobDocument extends mongoose.Document {
  clientId: string;
  status: JobStatus;
  uploadedFiles: FileMetadata[];
  extractedInvoices: ExtractedInvoiceData[];
  extractedStatements: ExtractedStatementData[];
  transactionRecords: TransactionRecord[];
  finalReport: string;
  createdAt: Date;
  updatedAt: Date;
}

const JobSchema = new Schema<JobDocument>(
  {
    clientId: { type: String, required: true },
    status: {
      type: String,
      enum: [
        'PENDING',
        'UPLOADED_DOCS',
        'PROCESSING_DOCS',
        'PROCESSING_AI',
        'COMPLETE',
        'FAILED',
      ],
      default: 'PENDING',
    },
    uploadedFiles: [
      {
        fileName: { type: String, required: true },
        mimeType: { type: String, required: true },
        filePath: { type: String, required: true },
      },
    ],
    extractedInvoices: [{ type: Object, default: [] }],
    extractedStatements: [{ type: Object, default: [] }],
    transactionRecords: [{ type: Object, default: [] }],
    finalReport: { type: String, default: '' },
  },
  {
    timestamps: true,
  },
);

export const JobModel = model<JobDocument>('Job', JobSchema);
