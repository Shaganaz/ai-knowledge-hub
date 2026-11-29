
import {
  useState,
  useEffect,
  useCallback,
  type ChangeEvent,
  type FormEvent,
  type DragEvent,
} from "react";

import { useParams, useNavigate } from "react-router-dom";

import {
  Upload,
  FileText,
  ArrowLeft,
  CheckCircle,
  Trash2,
  Loader2,
  X,
  BookOpen,
  Eye,
  Download,
  FolderOpen,
  Sparkles,
  File,
  CloudUpload,
  CalendarDays,
  HardDrive,
  MessageSquare,
  ArrowRight,
  ChevronDown,
} from "lucide-react";

import {
  uploadDocument,
  getDocuments,
  deleteDocument,
  getDocumentFile,
  type Document,
} from "../services/documentService";

import {
  getKnowledgeBases,
  type KnowledgeBase,
} from "../services/knowledgeBaseService";

function Documents() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([]);
  const [selectedKnowledgeBaseId, setSelectedKnowledgeBaseId] =
    useState<number | null>(id ? Number(id) : null);

  const [file, setFile] = useState<File | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);

  const [loadingKnowledgeBases, setLoadingKnowledgeBases] = useState(true);
  const [initialLoading, setInitialLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const MAX_FILE_SIZE = 10 * 1024 * 1024;
  const ALLOWED_EXTENSIONS = [".pdf", ".docx"];

  // Load the user's knowledge bases
  useEffect(() => {
    const loadKnowledgeBases = async () => {
      try {
        const data = await getKnowledgeBases();
        setKnowledgeBases(data);

        if (id) {
          const routeId = Number(id);
          const exists = data.some((kb) => kb.id === routeId);

          if (exists) {
            setSelectedKnowledgeBaseId(routeId);
          } else {
            setError("The requested knowledge base was not found.");
            setSelectedKnowledgeBaseId(null);
          }
        }
      } catch {
        setError("Unable to load knowledge bases.");
      } finally {
        setLoadingKnowledgeBases(false);
      }
    };

    loadKnowledgeBases();
  }, [id]);

  // Load documents belonging to the selected knowledge base
  const loadDocuments = useCallback(async () => {
    if (!selectedKnowledgeBaseId) {
      setDocuments([]);
      setInitialLoading(false);
      return;
    }

    setInitialLoading(true);
    setError("");

    try {
      const data = await getDocuments(selectedKnowledgeBaseId);
      setDocuments(data);
    } catch {
      setError("Unable to load documents. Please try again.");
    } finally {
      setInitialLoading(false);
    }
  }, [selectedKnowledgeBaseId]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  // Change selected knowledge base
  const handleKnowledgeBaseChange = (
    event: ChangeEvent<HTMLSelectElement>
  ) => {
    const value = event.target.value;

    setSelectedKnowledgeBaseId(value ? Number(value) : null);
    setDocuments([]);
    setFile(null);
    setError("");
    setSuccess("");
  };

  // Validate selected file
  const handleFileChange = (selectedFile: File | undefined) => {
    setError("");
    setSuccess("");

    if (!selectedFile) {
      setFile(null);
      return;
    }

    const extension = selectedFile.name
      .substring(selectedFile.name.lastIndexOf("."))
      .toLowerCase();

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setFile(null);
      setError("Unsupported file format. Please select a PDF or DOCX file.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setFile(null);
      setError("File size exceeds 10 MB. Please select a smaller file.");
      return;
    }

    setFile(selectedFile);
  };

  // Drag and drop
  const handleDragOver = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragActive(false);

    if (loading) return;

    handleFileChange(event.dataTransfer.files?.[0]);
  };

  // Upload document
  const handleUpload = async (event: FormEvent) => {
    event.preventDefault();

    if (!selectedKnowledgeBaseId) {
      setError("Please select a knowledge base first.");
      return;
    }

    if (!file) {
      setError("Please select a document.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await uploadDocument(selectedKnowledgeBaseId, file);

      setFile(null);
      await loadDocuments();

      setSuccess("Document uploaded and processed successfully!");
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Document upload failed."
      );
    } finally {
      setLoading(false);
    }
  };

  // View PDF or download DOCX
  const handleViewDocument = async (document: Document) => {
    const extension = document.filename
      .substring(document.filename.lastIndexOf("."))
      .toLowerCase();

    const previewWindow =
      extension === ".pdf" ? window.open("", "_blank") : null;

    try {
      setError("");

      const blob = await getDocumentFile(document.id);
      const objectUrl = URL.createObjectURL(blob);

      if (extension === ".pdf") {
        if (previewWindow) {
          previewWindow.location.href = objectUrl;
        } else {
          window.open(objectUrl, "_blank");
        }

        window.addEventListener(
          "pagehide",
          () => URL.revokeObjectURL(objectUrl),
          { once: true }
        );
      } else {
        const link = window.document.createElement("a");
        link.href = objectUrl;
        link.download = document.filename;

        window.document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      }
    } catch (err: any) {
      previewWindow?.close();

      setError(
        err.response?.data?.detail || "Unable to open this document."
      );
    }
  };

  // Delete document
  const handleDeleteDocument = async (
    documentId: number,
    filename: string
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${filename}"? Its chunks and embeddings will also be removed.`
    );

    if (!confirmed) return;

    setDeletingId(documentId);
    setError("");
    setSuccess("");

    try {
      await deleteDocument(documentId);

      setDocuments((previous) =>
        previous.filter((document) => document.id !== documentId)
      );

      setSuccess("Document deleted successfully!");
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to delete document."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const selectedKnowledgeBase = knowledgeBases.find(
    (kb) => kb.id === selectedKnowledgeBaseId
  );

  const formatFileSize = (size: number) => {
    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="min-h-screen bg-app-bg px-4 py-7 text-text-primary transition-colors duration-300 md:px-8 md:py-10">
      <div className="mx-auto max-w-6xl">

        {/* Back Navigation */}
        <button
          onClick={() =>
            navigate(id ? "/knowledge-bases" : "/dashboard")
          }
          className="group mb-8 flex items-center gap-2 text-sm font-medium text-text-secondary transition hover:text-primary"
        >
          <ArrowLeft
            size={18}
            className="transition-transform group-hover:-translate-x-1"
          />
          {id ? "Back to Knowledge Bases" : "Back to Dashboard"}
        </button>

        {/* Page Header */}
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-accent-soft px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles size={14} />
              DOCUMENT WORKSPACE
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-text-primary md:text-4xl">
              Documents
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-text-secondary md:text-base">
              Upload, organize and manage your documents. Your AI knowledge
              assistant uses them to answer your questions.
            </p>
          </div>

          
{selectedKnowledgeBaseId && (
  <button
    type="button"
    onClick={() =>
      navigate(`/chat?knowledgeBaseId=${selectedKnowledgeBaseId}`)
    }
    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5 hover:shadow-indigo-500/30"
  >
    <MessageSquare size={19} />
    Open AI Chat
    <ArrowRight size={18} />
  </button>
)}

        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-danger">
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-success">
            <div className="flex items-center gap-2">
              <CheckCircle size={19} />
              {success}
            </div>

            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Dismiss success message"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* Knowledge Base Selector */}
        <section className="mb-8 rounded-2xl border border-border bg-surface p-5 shadow-xl shadow-indigo-950/5 md:p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20">
              <BookOpen size={23} />
            </div>

            <div>
              <h2 className="font-bold text-text-primary">
                Choose Knowledge Base
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                Select where you want to manage your documents.
              </p>
            </div>
          </div>

          <div className="relative">
  <select
    value={selectedKnowledgeBaseId ?? ""}
    onChange={handleKnowledgeBaseChange}
    disabled={loadingKnowledgeBases || Boolean(id)}
    className="w-full appearance-none rounded-xl border border-border bg-surface-muted px-4 py-3.5 pr-12 text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-70"
  >
    <option value="">
      {loadingKnowledgeBases
        ? "Loading knowledge bases..."
        : "Choose a knowledge base"}
    </option>

    {knowledgeBases.map((kb) => (
      <option key={kb.id} value={kb.id}>
        {kb.name}
      </option>
    ))}
  </select>

  <ChevronDown
    size={19}
    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary"
  />
</div>

          {selectedKnowledgeBase && (
            <div className="mt-4 flex items-center gap-2 text-sm text-text-secondary">
              <FolderOpen size={16} className="text-primary" />
              Managing documents in
              <span className="font-semibold text-text-primary">
                {selectedKnowledgeBase.name}
              </span>
            </div>
          )}
        </section>

        {!loadingKnowledgeBases && knowledgeBases.length === 0 ? (
          /* No Knowledge Bases */
          <section className="rounded-2xl border border-border bg-surface px-6 py-16 text-center shadow-xl shadow-indigo-950/5">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-xl shadow-indigo-500/20">
              <BookOpen size={36} />
            </div>

            <h2 className="text-xl font-bold text-text-primary">
              No knowledge bases yet
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-text-secondary">
              Create a knowledge base before uploading documents.
            </p>

            <button
              onClick={() => navigate("/knowledge-bases")}
              className="mt-6 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5"
            >
              Create Knowledge Base
            </button>
          </section>
        ) : !selectedKnowledgeBaseId ? (
          /* Select Knowledge Base */
          <section className="rounded-2xl border border-border bg-surface px-6 py-16 text-center shadow-xl shadow-indigo-950/5">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-accent-soft text-primary">
              <FolderOpen size={36} />
            </div>

            <h2 className="text-xl font-bold text-text-primary">
              Choose a knowledge base
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-text-secondary">
              Select a knowledge base above to view and manage its documents.
            </p>
          </section>
        ) : (
          <>
            {/* Upload Section */}
            <section className="mb-8 overflow-hidden rounded-2xl border border-border bg-surface shadow-xl shadow-indigo-950/5">
              <div className="border-b border-border p-5 md:p-7">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20">
                    <CloudUpload size={24} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-text-primary">
                      Upload Documents
                    </h2>
                    <p className="mt-1 text-sm text-text-secondary">
                      Add documents to {selectedKnowledgeBase?.name}.
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleUpload} className="p-5 md:p-7">
                <label
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-12 text-center transition-all duration-300 ${
                    dragActive
                      ? "border-primary bg-accent-soft scale-[1.01]"
                      : "border-border bg-surface-muted/50 hover:border-primary hover:bg-accent-soft/50"
                  } ${loading ? "cursor-not-allowed opacity-60" : ""}`}
                >
                  <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-xl shadow-indigo-500/20">
                    <Upload size={29} />
                  </div>

                  <span className="text-lg font-bold text-text-primary">
                    {dragActive
                      ? "Drop your document here"
                      : "Drag and drop your document"}
                  </span>

                  <span className="mt-2 text-sm text-text-secondary">
                    or click below to browse your files
                  </span>

                  <span className="mt-5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:shadow-lg">
                    Browse Files
                  </span>

                  <span className="mt-5 text-xs text-text-secondary">
                    Supported formats: PDF, DOCX · Maximum size: 10 MB
                  </span>

                  <input
                    type="file"
                    accept=".pdf,.docx"
                    className="hidden"
                    disabled={loading}
                    onChange={(event) => {
                      handleFileChange(event.target.files?.[0]);
                      event.target.value = "";
                    }}
                  />
                </label>

                {/* Selected File */}
                {file && (
                  <div className="mt-5 flex flex-col justify-between gap-4 rounded-2xl border border-primary/20 bg-accent-soft/50 p-4 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
                        <FileText size={23} />
                      </div>

                      <div className="min-w-0">
                        <p className="break-all font-semibold text-text-primary">
                          {file.name}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-text-secondary">
                          <HardDrive size={14} />
                          {formatFileSize(file.size)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setFile(null)}
                      disabled={loading}
                      className="self-end rounded-lg p-2 text-text-secondary transition hover:bg-red-500/10 hover:text-danger sm:self-center"
                      aria-label="Remove selected file"
                    >
                      <X size={20} />
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!file || loading}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                >
                  {loading ? (
                    <>
                      <Loader2 size={19} className="animate-spin" />
                      Uploading and processing...
                    </>
                  ) : (
                    <>
                      <Upload size={19} />
                      Upload Document
                    </>
                  )}
                </button>
              </form>
            </section>

            {/* Document Library */}
            <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xl shadow-indigo-950/5">
              <div className="flex flex-col justify-between gap-4 border-b border-border p-5 sm:flex-row sm:items-center md:p-7">
                <div>
                  <div className="flex items-center gap-2">
                    <FileText size={21} className="text-primary" />
                    <h2 className="text-xl font-bold text-text-primary">
                      Document Library
                    </h2>
                  </div>

                  <p className="mt-2 text-sm text-text-secondary">
                    Your uploaded documents in {selectedKnowledgeBase?.name}.
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start rounded-xl border border-primary/20 bg-accent-soft px-4 py-2 text-sm font-semibold text-primary">
                  <File size={16} />
                  {documents.length} files
                </div>
              </div>

              <div className="p-5 md:p-7">
                {initialLoading ? (
                  <div className="flex flex-col items-center justify-center py-16">
                    <Loader2 size={34} className="animate-spin text-primary" />
                    <p className="mt-4 text-sm text-text-secondary">
                      Loading your documents...
                    </p>
                  </div>
                ) : documents.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-surface-muted/50 px-4 py-14 text-center">
                    <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-soft text-primary">
                      <FileText size={30} />
                    </div>

                    <h3 className="text-lg font-bold text-text-primary">
                      Your library is empty
                    </h3>

                    <p className="mt-2 text-sm text-text-secondary">
                      Upload your first PDF or DOCX document to get started.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {documents.map((document) => {
                      const isPdf = document.filename
                        .toLowerCase()
                        .endsWith(".pdf");

                      return (
                        <div
                          key={document.id}
                          className="group flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface-muted/40 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg hover:shadow-indigo-500/5 sm:flex-row sm:items-center"
                        >
                          <div className="flex min-w-0 items-start gap-3">
                            <div
                              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white shadow-md ${
                                isPdf
                                  ? "bg-gradient-to-br from-rose-500 to-orange-500"
                                  : "bg-gradient-to-br from-indigo-500 to-violet-600"
                              }`}
                            >
                              <FileText size={23} />
                            </div>

                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() =>
                                  window.open(
                                    `/documents/${document.id}/preview`,
                                    "_blank",
                                    "noopener,noreferrer"
                                  )
                                }
                                className="break-all text-left font-semibold text-text-primary transition hover:text-primary hover:underline"
                              >
                                {document.filename}
                              </button>

                              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-secondary">
                                <span className="flex items-center gap-1">
                                  <HardDrive size={13} />
                                  {formatFileSize(document.file_size)}
                                </span>

                                <span className="flex items-center gap-1">
                                  <CalendarDays size={13} />
                                  {new Date(
                                    document.created_at
                                  ).toLocaleDateString()}
                                </span>

                                <span className="rounded-md bg-surface px-2 py-1 font-medium uppercase">
                                  {isPdf ? "PDF" : "DOCX"}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1.5 text-xs font-semibold text-success">
                              <CheckCircle size={13} />
                              {document.status}
                            </span>

                            <button
                              type="button"
                              onClick={() => handleViewDocument(document)}
                              disabled={deletingId !== null}
                              title={isPdf ? "View PDF" : "Download Word document"}
                              className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-medium text-text-secondary transition hover:border-primary hover:bg-accent-soft hover:text-primary disabled:opacity-50"
                            >
                              {isPdf ? (
                                <>
                                  <Eye size={17} />
                                  View
                                </>
                              ) : (
                                <>
                                  <Download size={17} />
                                  Download
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteDocument(
                                  document.id,
                                  document.filename
                                )
                              }
                              disabled={deletingId !== null}
                              title="Delete document"
                              aria-label={`Delete ${document.filename}`}
                              className="rounded-xl p-2 text-text-secondary transition hover:bg-red-500/10 hover:text-danger disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {deletingId === document.id ? (
                                <Loader2 size={19} className="animate-spin" />
                              ) : (
                                <Trash2 size={19} />
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

export default Documents;
