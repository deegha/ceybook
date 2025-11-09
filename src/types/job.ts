export type JobStatus =
  | 'PENDING'
  | 'PROCESSING_DOCS'
  | 'PROCESSING_AI'
  | 'COMPLETE'
  | 'FAILED';

export interface FileMetadata {
  fileName: string;
  mimeType: string;
  filePath: string; // GCS URL for worker access
}

// --- Raw Data from Document AI ---
// This represents the raw, potentially messy output from the Google Document AI API
export interface RawDocumentData {
  text: string;
  entities: Array<any>; // Array of Document AI entity objects
}

// --- Structured Business Data ---
// 1. Invoice Data (Cleaned and normalized from Doc AI entities)
export interface ExtractedInvoiceData {
  invoiceId: string;
  vendorName: string;
  invoiceDate: Date;
  dueDate: Date;
  totalAmount: number;
  currency: string;
  extractedLineItems: {
    description: string;
    amount: number;
    quantity: number;
  }[];
}

// 2. Bank Statement Transaction Data
export interface ExtractedStatementData {
  accountId: string;
  bankName: string;
  transactionDate: Date;
  description: string;
  amount: number;
  transactionType: 'DEBIT' | 'CREDIT';
}

// --- Final Output Data ---
// This is what the ReportCalculator will generate and save
export interface TransactionRecord extends ExtractedStatementData {
  category: string; // e.g., 'Utility Expense', 'Revenue' - added by Gemini
}
