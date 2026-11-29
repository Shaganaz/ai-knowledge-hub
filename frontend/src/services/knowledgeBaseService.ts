
import api from "./api";

export interface KnowledgeBase {
  id: number;
  name: string;
  description: string | null;
  user_id: number;
  created_at: string;
}

export interface KnowledgeBaseCreate {
  name: string;
  description: string;
}

export const getKnowledgeBases = async () => {
  const response = await api.get<KnowledgeBase[]>("/knowledge-bases/");
  return response.data;
};

export const createKnowledgeBase = async (
  data: KnowledgeBaseCreate
) => {
  const response = await api.post<KnowledgeBase>(
    "/knowledge-bases/",
    data
  );
  return response.data;
};

export const deleteKnowledgeBase = async (id: number) => {
  await api.delete(`/knowledge-bases/${id}`);
};
