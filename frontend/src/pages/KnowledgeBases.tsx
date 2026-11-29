
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Plus,
  BookOpen,
  Trash2,
  FileText,
  ArrowLeft,
  X,
  CalendarDays,
  Loader2,
  FolderOpen,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

import {
  getKnowledgeBases,
  createKnowledgeBase,
  deleteKnowledgeBase,
  type KnowledgeBase,
} from "../services/knowledgeBaseService";


function KnowledgeBases() {
  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([]);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  const loadKnowledgeBases = useCallback(async () => {
    try {
      setError("");
      const data = await getKnowledgeBases();
      setKnowledgeBases(data);
    } catch {
      setError("Unable to load knowledge bases. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadKnowledgeBases();
  }, [loadKnowledgeBases]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName) {
      setError("Please enter a knowledge base name.");
      return;
    }

    setCreating(true);
    setError("");
    setSuccess("");

    try {
      await createKnowledgeBase({
        name: trimmedName,
        description: trimmedDescription,
      });

      setName("");
      setDescription("");
      setShowForm(false);
      setSuccess("Knowledge base created successfully!");

      await loadKnowledgeBases();
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          "Unable to create knowledge base."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: number, kbName: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${kbName}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");
    setSuccess("");

    try {
      await deleteKnowledgeBase(id);

      setKnowledgeBases((previous) =>
        previous.filter((kb) => kb.id !== id)
      );

      setSuccess("Knowledge base deleted successfully!");
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          "Unable to delete knowledge base."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleOpen = (id: number) => {
    navigate(`/knowledge-bases/${id}/documents`);
  };

  return (
    <div className="min-h-screen bg-app-bg text-text-primary transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-5 py-8 md:px-8">

        {/* Top Navigation */}
        <div className="mb-10 flex items-center justify-between">
          <button
            onClick={() => navigate("/dashboard")}
            className="group flex items-center gap-2 text-sm font-medium text-text-secondary transition hover:text-primary"
          >
            <ArrowLeft
              size={18}
              className="transition-transform group-hover:-translate-x-1"
            />
            Back to Dashboard
          </button>

        </div>

        {/* Page Header */}
        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-accent-soft px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles size={14} />
              YOUR KNOWLEDGE LIBRARY
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-text-primary md:text-4xl">
              Knowledge Bases
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-text-secondary md:text-base">
              Organize your documents, build your own knowledge space,
              and let AI help you find the information you need.
            </p>
          </div>

          <button
            onClick={() => {
              setShowForm(!showForm);
              setError("");
              setSuccess("");
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/30"
          >
            {showForm ? <X size={19} /> : <Plus size={19} />}
            {showForm ? "Cancel" : "Create Knowledge Base"}
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-danger">
            <p>{error}</p>
            <button onClick={() => setError("")} aria-label="Dismiss error">
              <X size={18} />
            </button>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-success">
            <p>{success}</p>
            <button
              onClick={() => setSuccess("")}
              aria-label="Dismiss success message"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* Create Knowledge Base Form */}
        {showForm && (
          <form
            onSubmit={handleCreate}
            className="mb-10 rounded-2xl border border-border bg-surface p-6 shadow-xl shadow-indigo-950/10 md:p-8"
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 p-3 text-white">
                <FolderOpen size={22} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-text-primary">
                  Create a Knowledge Base
                </h2>
                <p className="mt-1 text-sm text-text-secondary">
                  Give your knowledge space a name and description.
                </p>
              </div>
            </div>

            <div className="mb-5">
              <label
                htmlFor="kb-name"
                className="mb-2 block text-sm font-semibold text-text-primary"
              >
                Knowledge Base Name
              </label>

              <input
                id="kb-name"
                type="text"
                placeholder="Example: Company Policies"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                required
                disabled={creating}
                className="w-full rounded-xl border border-border bg-surface-muted px-4 py-3 text-text-primary outline-none transition placeholder:text-text-secondary/60 focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
              />
            </div>

            <div className="mb-6">
              <label
                htmlFor="kb-description"
                className="mb-2 block text-sm font-semibold text-text-primary"
              >
                Description
              </label>

              <textarea
                id="kb-description"
                placeholder="Describe what documents this knowledge base will contain..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                disabled={creating}
                className="w-full resize-none rounded-xl border border-border bg-surface-muted px-4 py-3 text-text-primary outline-none transition placeholder:text-text-secondary/60 focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={creating || !name.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                {creating ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus size={18} />
                    Create Knowledge Base
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setName("");
                  setDescription("");
                  setError("");
                }}
                disabled={creating}
                className="rounded-xl border border-border px-6 py-3 font-medium text-text-secondary transition hover:bg-surface-muted disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Knowledge Base Count */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-text-primary">
              Your Collections
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              {knowledgeBases.length} knowledge base
              {knowledgeBases.length !== 1 ? "s" : ""} created
            </p>
          </div>

          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-primary">
            <BookOpen size={21} />
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface py-20">
            <Loader2 size={36} className="animate-spin text-primary" />
            <p className="mt-4 text-sm text-text-secondary">
              Loading your knowledge bases...
            </p>
          </div>
        ) : knowledgeBases.length === 0 ? (

          /* Empty State */
          <div className="rounded-2xl border border-border bg-surface px-6 py-20 text-center shadow-xl shadow-indigo-950/5">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-xl shadow-indigo-500/20">
              <FolderOpen size={38} />
            </div>

            <h2 className="text-2xl font-bold text-text-primary">
              Your knowledge journey starts here
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-text-secondary">
              Create your first knowledge base to bring your documents
              together and make them searchable with AI.
            </p>

            <button
              onClick={() => setShowForm(true)}
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5"
            >
              <Plus size={19} />
              Create Your First Knowledge Base
            </button>
          </div>

        ) : (

          /* Knowledge Base Cards */
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {knowledgeBases.map((kb) => (
              <div
                key={kb.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-lg shadow-indigo-950/5 transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/50 hover:shadow-xl hover:shadow-indigo-500/10"
              >
                <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-indigo-500/10 blur-3xl transition group-hover:bg-violet-500/20" />

                <div className="relative mb-6 flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20">
                    <BookOpen size={27} />
                  </div>

                  <button
                    onClick={() => handleDelete(kb.id, kb.name)}
                    disabled={deletingId !== null}
                    className="rounded-xl p-2.5 text-text-secondary transition hover:bg-red-500/10 hover:text-danger disabled:cursor-not-allowed disabled:opacity-50"
                    aria-label={`Delete ${kb.name}`}
                    title="Delete knowledge base"
                  >
                    {deletingId === kb.id ? (
                      <Loader2 size={19} className="animate-spin" />
                    ) : (
                      <Trash2 size={19} />
                    )}
                  </button>
                </div>

                <h3 className="relative break-words text-xl font-bold tracking-tight text-text-primary">
                  {kb.name}
                </h3>

                <p className="relative mt-3 min-h-12 break-words text-sm leading-6 text-text-secondary">
                  {kb.description || "No description provided."}
                </p>

                <div className="relative mt-5 flex items-center gap-2 text-xs text-text-secondary">
                  <CalendarDays size={15} />
                  Created {new Date(kb.created_at).toLocaleDateString()}
                </div>

                <div className="relative mt-auto pt-7">
                  <button
                    onClick={() => handleOpen(kb.id)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-primary/40 bg-accent-soft py-3 font-semibold text-primary transition-all duration-300 hover:border-primary hover:bg-primary hover:text-white"
                  >
                    <FileText size={18} />
                    Open Knowledge Base
                    <ArrowUpRight
                      size={17}
                      className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default KnowledgeBases;
