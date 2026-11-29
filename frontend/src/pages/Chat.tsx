
import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";

import {
  ArrowLeft,
  Send,
  Bot,
  User,
  FileText,
  Loader2,
  Plus,
  MessageSquare,
  Pencil,
  Trash2,
  Menu,
  CheckSquare,
  Square,
  ChevronDown,
} from "lucide-react";

import {
  createConversation,
  getConversations,
  getConversation,
  sendMessage,
  renameConversation,
  deleteConversation,
  type Conversation,
  type ChatMessage,
  type ChatSource,
} from "../services/chatService";

import {
  getKnowledgeBases,
  type KnowledgeBase,
} from "../services/knowledgeBaseService";

import {
  getDocuments,
  type Document,
} from "../services/documentService";


function Chat() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const routeKnowledgeBaseId = id ? Number(id) : null;
  const queryKnowledgeBaseId = Number(searchParams.get("knowledgeBaseId"));

  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([]);
  const [selectedKnowledgeBaseId, setSelectedKnowledgeBaseId] =
    useState<number | null>(null);

  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocumentIds, setSelectedDocumentIds] = useState<number[]>([]);

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] =
    useState<number | null>(null);

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Load knowledge bases when the page opens
  useEffect(() => {
    const loadKnowledgeBases = async () => {
      try {
        const data = await getKnowledgeBases();

        setKnowledgeBases(data);

        const preferredId =
          routeKnowledgeBaseId && routeKnowledgeBaseId > 0
            ? routeKnowledgeBaseId
            : queryKnowledgeBaseId > 0
              ? queryKnowledgeBaseId
              : null;

        const preferredExists = data.some(
          (kb) => kb.id === preferredId
        );

        if (preferredExists && preferredId) {
          setSelectedKnowledgeBaseId(preferredId);
        } else if (data.length > 0) {
          setSelectedKnowledgeBaseId(data[0].id);
        } else {
          setInitialLoading(false);
        }
      } catch (err: any) {
        setError(
          err.response?.data?.detail ||
          "Unable to load knowledge bases."
        );
        setInitialLoading(false);
      }
    };

    loadKnowledgeBases();
  }, [id, searchParams]);

  // Load documents and conversation history for the selected knowledge base
  useEffect(() => {
    if (!selectedKnowledgeBaseId) return;

    let cancelled = false;

    const loadKnowledgeBaseData = async () => {
      setInitialLoading(true);
      setError("");
      setMessages([]);
      setConversations([]);
      setActiveConversationId(null);

      try {
        const [documentData, conversationData] = await Promise.all([
          getDocuments(selectedKnowledgeBaseId),
          getConversations(selectedKnowledgeBaseId),
        ]);

        if (cancelled) return;

        setDocuments(documentData);
        setSelectedDocumentIds(documentData.map((doc) => doc.id));
        setConversations(conversationData);

        // Open the most recently updated conversation
        if (conversationData.length > 0) {
          const latestConversation = conversationData[0];
          const detail = await getConversation(latestConversation.id);

          if (cancelled) return;

          setActiveConversationId(detail.id);
          setMessages(detail.messages);
          setSelectedDocumentIds(detail.document_ids || []);
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(
            err.response?.data?.detail ||
            "Unable to load documents or conversation history."
          );
        }
      } finally {
        if (!cancelled) {
          setInitialLoading(false);
        }
      }
    };

    loadKnowledgeBaseData();

    return () => {
      cancelled = true;
    };
  }, [selectedKnowledgeBaseId]);

  // Scroll to the latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  // Change knowledge base
  const handleKnowledgeBaseChange = (value: string) => {
    const newId = Number(value);

    if (!newId || newId === selectedKnowledgeBaseId) return;

    setSelectedKnowledgeBaseId(newId);
    setQuestion("");
    setMessages([]);
    setConversations([]);
    setActiveConversationId(null);
    setSelectedDocumentIds([]);
    setSidebarOpen(false);
  };

  // Start a new conversation
  const handleNewConversation = () => {
    setActiveConversationId(null);
    setMessages([]);
    setQuestion("");
    setError("");
    setSidebarOpen(false);
  };

  // Select or deselect a document
  const handleDocumentToggle = (documentId: number) => {
    // Changing document scope starts a new conversation
    if (activeConversationId !== null) {
      setActiveConversationId(null);
      setMessages([]);
      setQuestion("");
    }

    setSelectedDocumentIds((previous) =>
      previous.includes(documentId)
        ? previous.filter((id) => id !== documentId)
        : [...previous, documentId]
    );
  };

  // Select all documents
  const handleSelectAll = () => {
    if (activeConversationId !== null) {
      setActiveConversationId(null);
      setMessages([]);
      setQuestion("");
    }

    setSelectedDocumentIds(documents.map((doc) => doc.id));
  };

  // Deselect all documents
  const handleDeselectAll = () => {
    if (activeConversationId !== null) {
      setActiveConversationId(null);
      setMessages([]);
      setQuestion("");
    }

    setSelectedDocumentIds([]);
  };

  // Open an existing conversation
  const handleSelectConversation = async (conversationId: number) => {
    setError("");
    setInitialLoading(true);

    try {
      const detail = await getConversation(conversationId);

      setActiveConversationId(detail.id);
      setMessages(detail.messages);
      setSelectedDocumentIds(detail.document_ids || []);
      setSidebarOpen(false);
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
        "Unable to open this conversation."
      );
    } finally {
      setInitialLoading(false);
    }
  };

  // Rename a conversation
  const handleRenameConversation = async (
    conversation: Conversation
  ) => {
    const newTitle = window.prompt(
      "Enter a new conversation name:",
      conversation.title
    );

    if (!newTitle || !newTitle.trim()) return;

    try {
      const updated = await renameConversation(
        conversation.id,
        newTitle.trim()
      );

      setConversations((previous) =>
        previous.map((item) =>
          item.id === updated.id ? updated : item
        )
      );
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
        "Unable to rename conversation."
      );
    }
  };

  // Delete a conversation
  const handleDeleteConversation = async (
    conversationId: number
  ) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this conversation?"
    );

    if (!confirmed) return;

    try {
      await deleteConversation(conversationId);

      setConversations((previous) =>
        previous.filter((item) => item.id !== conversationId)
      );

      if (activeConversationId === conversationId) {
        setActiveConversationId(null);
        setMessages([]);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
        "Unable to delete conversation."
      );
    }
  };

  // Send a question
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedQuestion = question.trim();

    if (
      !trimmedQuestion ||
      !selectedKnowledgeBaseId ||
      loading ||
      initialLoading
    ) {
      return;
    }

    if (selectedDocumentIds.length === 0) {
      setError("Please select at least one document before asking a question.");
      return;
    }

    setQuestion("");
    setError("");
    setLoading(true);

    const temporaryUserMessage: ChatMessage = {
      id: Date.now(),
      conversation_id: activeConversationId ?? 0,
      role: "user",
      content: trimmedQuestion,
      created_at: new Date().toISOString(),
    };

    setMessages((previous) => [
      ...previous,
      temporaryUserMessage,
    ]);

    try {
      let conversationId = activeConversationId;

      // Create a conversation with the selected documents
      if (!conversationId) {
        const newConversation = await createConversation(
          selectedKnowledgeBaseId,
          trimmedQuestion.slice(0, 60),
          selectedDocumentIds
        );

        conversationId = newConversation.id;

        setActiveConversationId(conversationId);

        setConversations((previous) => [
          newConversation,
          ...previous,
        ]);
      }

      if (!conversationId) {
        throw new Error("Unable to create conversation.");
      }

      // Send question to the backend
      await sendMessage(
        conversationId,
        trimmedQuestion
      );

      // Retrieve saved messages from the database
      const detail = await getConversation(conversationId);

      setMessages(detail.messages);
      setSelectedDocumentIds(detail.document_ids || []);

      // Update conversation history
      setConversations((previous) => [
        detail,
        ...previous.filter(
          (conversation) => conversation.id !== detail.id
        ),
      ]);
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to get an AI response. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const allDocumentsSelected =
    documents.length > 0 &&
    selectedDocumentIds.length === documents.length;

  return (
    <div className="flex h-screen overflow-hidden bg-app-bg text-text-primary transition-colors duration-300">

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-20 bg-black/50 md:hidden"
        />
      )}

      {/* Conversation Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-72 shrink-0 flex-col border-r border-border bg-surface text-text-primary shadow-xl shadow-indigo-950/10 transition-transform duration-300 md:static md:translate-x-0 ${
  sidebarOpen ? "translate-x-0" : "-translate-x-full"
}`}
      >
        <div className="border-b border-border p-5">
  <div className="flex items-center gap-3">
    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20">
      <Bot size={24} />
    </div>

    <div>
      <h1 className="text-lg font-bold tracking-tight text-text-primary">
        AI Knowledge Hub
      </h1>
      <p className="mt-1 text-xs text-text-secondary">
        Your intelligent workspace
      </p>
    </div>
  </div>
</div>

        <div className="p-4">
          <button
            onClick={handleNewConversation}
            disabled={loading || !selectedKnowledgeBaseId}
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 p-3.5 font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={19} />
            New Chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-4">
          <p className="mb-3 px-2 text-xs font-bold uppercase tracking-widest text-text-secondary">
  Recent Conversations
</p>

          {conversations.length === 0 ? (
            <p className="px-2 text-sm text-text-secondary">
              No conversations yet.
            </p>
          ) : (
            <div className="space-y-2">
              {conversations.map((conversation) => (
                <div
                  key={conversation.id}
                  className={`group flex items-center gap-1 rounded-xl border transition-all duration-200 ${
  activeConversationId === conversation.id
    ? "border-primary/30 bg-accent-soft"
    : "border-transparent hover:border-border hover:bg-surface-muted"
}`}
                >
                  <button
                    onClick={() =>
                      handleSelectConversation(conversation.id)
                    }
                    disabled={loading || initialLoading}
                    className="flex min-w-0 flex-1 items-center gap-3 p-3 text-left text-sm text-text-primary"
                  >
                    <MessageSquare size={17} className="shrink-0 text-primary" />

                    <span className="truncate">
                      {conversation.title}
                    </span>
                  </button>

                  <button
                    onClick={() =>
                      handleRenameConversation(conversation)
                    }
                    disabled={loading}
                    title="Rename conversation"
                    className="rounded-lg p-2 text-text-secondary transition hover:bg-accent-soft hover:text-primary"
                  >
                    <Pencil size={15} />
                  </button>

                  <button
                    onClick={() =>
                      handleDeleteConversation(conversation.id)
                    }
                    disabled={loading}
                    title="Delete conversation"
                    className="mr-2 rounded-lg p-2 text-text-secondary transition hover:bg-red-500/10 hover:text-danger"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-border p-4">
          <button
  onClick={() => navigate("/dashboard")}
  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-text-secondary transition hover:bg-surface-muted hover:text-primary"
>
  <ArrowLeft size={18} />
  Back to Dashboard
</button>
        </div>
      </aside>

      {/* Main Chat Area */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* Header */}
        <header className="border-b border-border bg-surface px-4 py-4 md:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 md:hidden"
              aria-label="Open conversation history"
            >
              <Menu size={22} />
            </button>

            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold tracking-tight text-text-primary">
  AI Assistant
</h2>

<p className="text-sm text-text-secondary">
  Ask questions about your selected documents.
</p>
            </div>
          </div>

          {/* Knowledge Base Selector */}
          <div className="mt-4">
            <label className="mb-2 block text-sm font-semibold text-text-primary">
  Select Knowledge Base
</label>

            <div className="relative w-full md:max-w-md">
  <select
    value={selectedKnowledgeBaseId ?? ""}
    onChange={(e) => handleKnowledgeBaseChange(e.target.value)}
    disabled={knowledgeBases.length === 0 || loading}
    className="w-full appearance-none rounded-xl border border-border bg-surface-muted p-3 pr-12 text-sm text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed"
  >
    {knowledgeBases.length === 0 ? (
      <option value="">No knowledge bases available</option>
    ) : (
      knowledgeBases.map((kb) => (
        <option key={kb.id} value={kb.id}>
          {kb.name}
        </option>
      ))
    )}
  </select>

  <ChevronDown
    size={20}
    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary"
  />
    </div>
          </div>

          {/* Document Selection */}
          <div className="mt-4 rounded-2xl border border-border bg-surface-muted/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-text-primary">
  Select Documents
</h3>
                <p className="text-xs text-text-secondary">
  The AI will search only the documents you select.
</p>
              </div>

              <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-primary">
  {selectedDocumentIds.length} of {documents.length} selected
</span>
            </div>

            <div className="mt-3 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleSelectAll}
                disabled={
                  documents.length === 0 ||
                  allDocumentsSelected ||
                  loading
                }
                className="flex items-center gap-1 text-xs font-medium text-primary hover:opacity-80 disabled:opacity-40"
              >
                <CheckSquare size={15} />
                Select All
              </button>

              <button
                type="button"
                onClick={handleDeselectAll}
                disabled={
                  selectedDocumentIds.length === 0 ||
                  loading
                }
                className="flex items-center gap-1 text-xs font-medium text-text-secondary hover:text-text-primary disabled:opacity-40"
              >
                <Square size={15} />
                Deselect All
              </button>
            </div>

            {documents.length === 0 ? (
              <p className="mt-3 text-sm text-text-secondary">
                No documents found in this knowledge base. Upload documents first.
              </p>
            ) : (
              <div className="mt-3 max-h-36 space-y-2 overflow-y-auto">
                {documents.map((document) => {
                  const isSelected = selectedDocumentIds.includes(
                    document.id
                  );

                  return (
                    <label
                      key={document.id}
                      className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-surface p-3 transition-all hover:border-primary hover:bg-accent-soft"
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() =>
                          handleDocumentToggle(document.id)
                        }
                        disabled={loading}
                        className="h-4 w-4 accent-indigo-500"
                      />

                      <FileText
                        size={17}
                        className="shrink-0 text-primary"
                      />

                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-text-primary">
                        {document.filename}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        </header>

        {/* Messages */}
        <main className="flex-1 overflow-y-auto px-3 py-5 md:px-6 md:py-8">
          <div className="mx-auto max-w-4xl space-y-6">

            {initialLoading ? (
              <div className="flex justify-center py-20">
                <Loader2
                  className="animate-spin text-primary"
                  size={30}
                />
              </div>
            ) : !selectedKnowledgeBaseId ? (
              <div className="py-20 text-center">
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-xl shadow-indigo-500/20">
  <Bot size={34} />
</div>
                <h2 className="text-xl font-bold text-text-primary">
                  Create a knowledge base first
                </h2>
                <p className="mt-2 text-text-secondary">
                  Create a knowledge base and upload documents to start chatting.
                </p>
                <button
                  onClick={() => navigate("/knowledge-bases")}
                  className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Go to Knowledge Bases
                </button>
              </div>
            ) : messages.length === 0 ? (
              <div className="py-20 text-center">
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-xl shadow-indigo-500/20">
  <Bot size={34} />
</div>

                <h2 className="text-2xl font-bold tracking-tight text-text-primary md:text-3xl">
  Ask your documents anything
</h2>

                <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-text-secondary md:text-base">
                  Select one or more documents above and ask a question.
                  I'll use only those documents to find your answer.
                </p>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${
                    message.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-primary">
  <Bot size={20} />
</div>
                  )}

                  <div
                    className={`max-w-[90%] break-words rounded-2xl p-4 shadow-sm md:max-w-[85%] ${
  message.role === "user"
    ? "bg-gradient-to-br from-indigo-600 to-violet-600 text-white"
    : "border border-border bg-surface text-text-primary"
}`}
                  >
                    <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
                      {message.role === "user" ? (
                        <User size={16} />
                      ) : (
                        <Bot size={16} />
                      )}

                      {message.role === "user"
                        ? "You"
                        : "AI Assistant"}
                    </div>

                    <p className="whitespace-pre-wrap text-sm leading-7">
                      {message.content}
                    </p>

                    {message.sources &&
                      message.sources.length > 0 && (
                        <div className="mt-4 border-t border-border pt-3">
                          <p className="mb-2 text-xs font-bold tracking-wider text-text-secondary">
  SOURCES
</p>

                          <div className="space-y-2">
                            {message.sources.map(
                              (source: ChatSource) => (
                                <div
                                  key={source.chunk_id}
                                  className="flex items-start gap-3 rounded-xl border border-border bg-surface-muted p-3"
                                >
                                  <FileText
                                    size={18}
                                    className="mt-1 shrink-0 text-primary"
                                  />

                                  <div>
                                    <p className="text-sm font-medium text-text-primary">
                                      {source.filename}
                                    </p>

                                    <p className="text-xs text-text-secondary">
                                      Chunk {source.chunk_index}
                                      {" · "}
                                      Similarity:{" "}
                                      {(source.similarity * 100).toFixed(2)}%
                                    </p>
                                  </div>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}
                  </div>

                  {message.role === "user" && (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-600">
                      <User size={20} />
                    </div>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="flex items-center gap-3 text-text-secondary">
                <Loader2
                  className="animate-spin text-primary"
                  size={22}
                />
                Searching selected documents and generating an answer...
              </div>
            )}

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <div ref={messagesEndRef} />
          </div>
        </main>

        {/* Question Input */}
        <footer className="border-t border-border bg-surface p-3 md:p-5">
          <form
            onSubmit={handleSend}
            className="mx-auto flex max-w-4xl items-center gap-3"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={
                selectedDocumentIds.length > 0
                  ? "Ask a question about your selected documents..."
                  : "Select at least one document first..."
              }
              disabled={
                loading ||
                initialLoading ||
                !selectedKnowledgeBaseId ||
                selectedDocumentIds.length === 0
              }
              className="flex-1 rounded-2xl border border-border bg-surface-muted px-5 py-4 text-sm text-text-primary outline-none transition placeholder:text-text-secondary/60 focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
            />

            <button
              type="submit"
              disabled={
                !question.trim() ||
                loading ||
                initialLoading ||
                !selectedKnowledgeBaseId ||
                selectedDocumentIds.length === 0
              }
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/20 transition-all hover:-translate-y-0.5 hover:shadow-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
              aria-label="Send question"
            >
              <Send size={20} />
            </button>
          </form>
        </footer>
      </div>
    </div>
  );
}

export default Chat;
