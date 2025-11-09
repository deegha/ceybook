import { GoogleGenAI } from '@google/genai';
import { DocumentProcessorServiceClient } from '@google-cloud/documentai';
import {
  RawDocumentData,
  ExtractedInvoiceData,
  ExtractedStatementData,
} from '@/types/job';

const GEMINI_API_KEY: string = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL: string =
  process.env.GEMINI_MODEL || 'gemini-2.5-flash-preview-09-2025';

const DOCAI_INVOICE_ID: string = process.env.DOCAI_INVOICE_PROCESSOR_ID || '';
const DOCAI_BANK_STATEMENT_ID: string =
  process.env.DOCAI_BANK_STATEMENT_PROCESSOR_ID || '';
const GCP_PROJECT_ID: string = process.env.GCP_PROJECT_ID || '';
const GCP_LOCATION: string = process.env.GCP_LOCATION || 'us';

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
const docAiClient = new DocumentProcessorServiceClient();

const INVOICE_PROCESSOR_PATH = `projects/${GCP_PROJECT_ID}/locations/${GCP_LOCATION}/processors/${DOCAI_INVOICE_ID}`;
const BANK_STATEMENT_PROCESSOR_PATH = `projects/${GCP_PROJECT_ID}/locations/${GCP_LOCATION}/processors/${DOCAI_BANK_STATEMENT_ID}`;

// ======================================================================
// 1. GEMINI CLASSIFICATION CLIENT
// ======================================================================

export const categorizeTransaction = async (
  description: string,
  categories: string[],
): Promise<string> => {
  if (!GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured.');
  }

  const categoryList = categories.join(', ');

  const systemPrompt = `You are a professional bookkeeper. Your task is to categorize the transaction description provided by the user. You must only respond with one category name from the provided list. Do not include any explanations, punctuation, or numbers.`;

  const userPrompt = `Transaction: "${description}". Assign it to one of these categories: ${categoryList}.`;

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      config: {
        temperature: 0.0,
        systemInstruction: systemPrompt,
      },
    });

    if (!response || !response.text) {
      console.error(
        'Gemini Classification Error:',
        'response.text is undefined',
      );
      throw new Error('AI classification failed.');
    }

    const classification = response.text.trim();
    return classification;
  } catch (error) {
    console.error('Gemini Classification Error:', error);
    throw new Error('AI classification failed.');
  }
};

// ======================================================================
// 2. DOCUMENT AI EXTRACTION CLIENT
// ======================================================================

const processDocument = async (
  processorPath: string,
  fileBuffer: Buffer,
  mimeType: string,
): Promise<RawDocumentData> => {
  if (!GCP_PROJECT_ID || !GCP_LOCATION) {
    throw new Error(
      'Document AI configuration (Project ID/Location) is incomplete.',
    );
  }

  const request = {
    name: processorPath,
    document: {
      content: fileBuffer.toString('base64'),
      mimeType: mimeType,
    },
  };

  const [result] = await docAiClient.processDocument(request);

  if (!result.document) {
    throw new Error('Document AI returned no document structure.');
  }

  return {
    text: result.document.text || '',
    entities: result.document.entities || [],
  };
};

export const extractInvoiceData = async (
  fileBuffer: Buffer,
  mimeType: string,
): Promise<RawDocumentData> => {
  return processDocument(INVOICE_PROCESSOR_PATH, fileBuffer, mimeType);
};

export const extractBankStatementData = async (
  fileBuffer: Buffer,
  mimeType: string,
): Promise<RawDocumentData> => {
  return processDocument(BANK_STATEMENT_PROCESSOR_PATH, fileBuffer, mimeType);
};
