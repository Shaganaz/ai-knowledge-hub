
import api from "./api";

export interface Document {
  id: number;
  filename: string;
  content_type: string;
  file_size: number;
  status: string;
  knowledge_base_id: number;
  created_at: string;
}

export const uploadDocument = async (
  knowledgeBaseId: number,
  file: File
): Promise<Document> => {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.post<Document>(
    `/documents/${knowledgeBaseId}/upload`,
    formData
  );

  return response.data;
};


export const getDocuments = async (
  knowledgeBaseId: number
): Promise<Document[]> => {
  const response = await api.get<Document[]>(
    `/documents/knowledge-base/${knowledgeBaseId}`
  );

  return response.data;
};

export const deleteDocument = async (
  documentId: number
): Promise<void> => {
  await api.delete(`/documents/${documentId}`);
};

export const getDocumentFile = async (
  documentId: number
): Promise<Blob> => {
  const response = await api.get(
    `/documents/${documentId}/file`,
    {
      responseType: "blob",
    }
  );

  return response.data;
};