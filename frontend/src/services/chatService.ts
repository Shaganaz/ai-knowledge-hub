
import api from "./api";

export interface ChatSource {
  document_id: number;
  filename: string;
  chunk_id: number;
  chunk_index: number;
  similarity: number;
}

export interface ChatResponse {
  question: string;
  answer: string;
  sources: ChatSource[];
}

export interface Conversation {
  id: number;
  title: string;
  user_id: number;
  knowledge_base_id: number;
  document_ids: number[];
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: number;
  conversation_id: number;
  role: "user" | "assistant";
  content: string;
  sources?: ChatSource[] | null;
  created_at: string;
}

export interface ConversationDetail extends Conversation {
  messages: ChatMessage[];
}

// Create a new conversation with selected documents
export const createConversation = async (
  knowledgeBaseId: number,
  title: string,
  documentIds: number[]
): Promise<Conversation> => {
  const response = await api.post<Conversation>(
    `/knowledge-bases/${knowledgeBaseId}/conversations`,
    {
      title,
      document_ids: documentIds,
    }
  );

  return response.data;
};

// Get all conversations in a knowledge base
export const getConversations = async (
  knowledgeBaseId: number
): Promise<Conversation[]> => {
  const response = await api.get<Conversation[]>(
    `/knowledge-bases/${knowledgeBaseId}/conversations`
  );

  return response.data;
};

// Get one conversation with its messages
export const getConversation = async (
  conversationId: number
): Promise<ConversationDetail> => {
  const response = await api.get<ConversationDetail>(
    `/conversations/${conversationId}`
  );

  return response.data;
};

// Send a question and save the messages
export const sendMessage = async (
  conversationId: number,
  question: string
): Promise<ChatResponse> => {
  const response = await api.post<ChatResponse>(
    `/conversations/${conversationId}/messages`,
    {
      question,
      limit: 5,
    }
  );

  return response.data;
};

// Rename a conversation
export const renameConversation = async (
  conversationId: number,
  title: string
): Promise<Conversation> => {
  const response = await api.patch<Conversation>(
    `/conversations/${conversationId}`,
    { title }
  );

  return response.data;
};

// Delete a conversation
export const deleteConversation = async (
  conversationId: number
): Promise<void> => {
  await api.delete(`/conversations/${conversationId}`);
};
