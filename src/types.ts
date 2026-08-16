export interface ParsedReceipt {
  vendor: string | null;
  amount: number | null;
  currency: string | null;
  category: string | null;
  date: string | null;
}

export interface EditableReceipt {
  vendor: string;
  amount: string;
  currency: string;
  category: string;
  date: string;
}

export interface LedgerEntry {
  id: string;
  vendor: string;
  amount: number;
  currency: string;
  category: string;
  date: string;
  source_text: string;
  created_at: string;
}

export interface ExampleInvoice {
  id: string;
  label: string;
  text: string;
}

export interface UploadedImageInfo {
  dataUrl: string;
  name: string;
  size: number;
  type: string;
}

export type InputMode = 'text' | 'image';
