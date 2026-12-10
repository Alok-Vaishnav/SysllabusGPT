export type DocumentType = "PDF" | "DOCX" | "TXT";
export type DocumentStatus = "Uploaded" | "Processing" | "Processed" | "Failed";

export interface StudyDocument {
  id: string;
  name: string;
  type: DocumentType;
  size: string;
  fileSize: number;
  uploadDate: string;
  status: DocumentStatus;
  storageAvailable?: boolean;
  pages: number;
  category: string;
  excerpt: string;
}
