
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  BookOpen,
  FileText,
  MessageSquare,
  LayoutDashboard,
  LogOut,
  ArrowRight,
  FolderOpen,
  Settings,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import {
  getKnowledgeBases,
  type KnowledgeBase,
} from "../services/knowledgeBaseService";
import {
  getDocuments,
  type Document,
} from "../services/documentService";
import ThemeToggle from "../components/ThemeToggle";

interface RecentDocument extends Document {
  knowledgeBaseName: string;
}

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([]);
  const [recentDocuments, setRecentDocuments] = useState<RecentDocument[]>([]);

  const [knowledgeBaseCount, setKnowledgeBaseCount] = useState(0);
  const [documentCount, setDocumentCount] = useState(0);

  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState("");

  // Load dashboard information
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setError("");

        const data = await getKnowledgeBases();

        setKnowledgeBases(data);
        setKnowledgeBaseCount(data.length);

        const documentLists = await Promise.all(
          data.map(async (kb) => {
            const documents = await getDocuments(kb.id);

            return documents.map((document) => ({
              ...document,
              knowledgeBaseName: kb.name,
            }));
          })
        );

        const allDocuments = documentLists.flat();

        setDocumentCount(allDocuments.length);

        const sortedDocuments = allDocuments.sort(
          (a, b) =>
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime()
        );

        setRecentDocuments(sortedDocuments.slice(0, 5));
      } catch (err) {
        console.error("Unable to load dashboard:", err);
        setError("Unable to load dashboard information. Please refresh.");
      } finally {
        setStatsLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen flex-col bg-app-bg md:flex-row">

      {/* Sidebar */}
      <aside className="flex w-full shrink-0 flex-col bg-sidebar p-5 text-sidebar-text md:min-h-screen md:w-64 md:p-6">

        <h1 className="mb-6 text-xl font-bold md:mb-10">
          AI Knowledge Hub
        </h1>

        <nav className="flex gap-2 overflow-x-auto md:flex-col md:gap-3">

          <button
            onClick={() => navigate("/dashboard")}
            className="flex shrink-0 items-center gap-3 rounded-lg bg-primary p-3 text-left text-white shadow-lg shadow-indigo-950/20"
          >
            <LayoutDashboard size={20} />
            Dashboard
          </button>

          <button
            onClick={() => navigate("/knowledge-bases")}
            className="flex shrink-0 items-center gap-3 rounded-lg p-3 text-sidebar-text/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <BookOpen size={20} />
            Knowledge Bases
          </button>

          <button
            onClick={() => navigate("/documents")}
            className="flex shrink-0 items-center gap-3 rounded-lg p-3 text-sidebar-text/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <FileText size={20} />
            Documents
          </button>

          <button
            onClick={() => navigate("/chat")}
            className="flex shrink-0 items-center gap-3 rounded-lg p-3 text-sidebar-text/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <MessageSquare size={20} />
            AI Chat
          </button>

          <button
  onClick={() => navigate("/settings")}
  className="flex shrink-0 items-center gap-3 rounded-lg p-3 text-sidebar-text/80 transition-colors hover:bg-white/10 hover:text-white"
>
  <Settings size={20} />
  Settings
</button>

        </nav>

        {/* User and Logout */}
        <div className="mt-5 border-t border-white/10 pt-4 md:mt-auto md:pt-6">

          <div className="mb-4 px-3">
            <p className="text-sm font-medium">
              {user?.name || "User"}
            </p>

            <p className="truncate text-xs text-sidebar-text/60">
              {user?.email}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg p-3 text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut size={20} />
            Logout
          </button>

        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-5 md:p-8">

        {/* Page Header */}
        
<div className="mb-8 flex items-start justify-between gap-4">
  <div>
    <h2 className="text-2xl font-bold text-text-primary md:text-3xl">
      Dashboard
    </h2>

    <p className="mt-2 text-text-secondary">
      Welcome back, {user?.name || "User"}!
    </p>
  </div>

  <ThemeToggle />
</div>


        {/* Error Message */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm transition-colors">

            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20">
              <BookOpen size={25} />
            </div>

            <h3 className="text-sm font-medium text-text-secondary">
              Knowledge Bases
            </h3>

            <p className="mt-2 text-3xl font-bold text-text-primary">
              {statsLoading ? "..." : knowledgeBaseCount}
            </p>

          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm transition-colors">

            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20">
              <FileText size={25} />
            </div>

            <h3 className="text-sm font-medium text-text-secondary">
              Uploaded Documents
            </h3>

            <p className="mt-2 text-3xl font-bold text-text-primary">
              {statsLoading ? "..." : documentCount}
            </p>

          </div>

        </div>

        {/* Recent Knowledge Bases */}
        <section className="mt-8 rounded-2xl border border-border bg-surface p-6 shadow-xl shadow-indigo-950/5 transition-all duration-300">

          <div className="mb-6">
            <h3 className="text-xl font-bold tracking-tight text-text-primary">
              Recent Knowledge Bases
            </h3>

            <p className="mt-1 text-sm text-text-secondary">
              Your recently created knowledge bases
            </p>
          </div>

          {statsLoading ? (
            <p className="py-8 text-center text-text-secondary">
              Loading knowledge bases...
            </p>
          ) : knowledgeBases.length === 0 ? (
            <div className="py-10 text-center">
              <FolderOpen
                size={42}
                className="mx-auto mb-3 text-gray-300"
              />

              <h4 className="font-semibold text-text-primary">
                No knowledge bases yet
              </h4>

              <p className="mt-2 text-sm text-text-secondary">
                Your knowledge bases will appear here once created.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

              {knowledgeBases.slice(0, 4).map((kb) => (
                <button
                  key={kb.id}
                  type="button"
                  onClick={() =>
                    navigate(`/knowledge-bases/${kb.id}/documents`)
                  }
                  className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-surface-muted/50 p-4 text-left transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-lg hover:shadow-indigo-500/10"
                >

                  <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md">
  <BookOpen size={22} />
</div>

                    <div className="min-w-0">
                      <h4 className="truncate font-semibold text-text-primary">
                        {kb.name}
                      </h4>

                      <p className="mt-1 truncate text-sm text-text-secondary">
                        {kb.description || "No description provided"}
                      </p>
                    </div>

                  </div>

                  <ArrowRight
  size={20}
  className="shrink-0 text-primary transition-transform duration-300 group-hover:translate-x-1"
/>

                </button>
              ))}

            </div>
          )}

        </section>

        {/* Recent Documents */}
        <section className="mt-8 rounded-2xl border border-border bg-surface p-6 shadow-xl shadow-indigo-950/5 transition-all duration-300">

          <div className="mb-6">
            <h3 className="text-xl font-bold tracking-tight text-text-primary">
              Recent Documents
            </h3>

            <p className="mt-1 text-sm text-text-secondary">
              Recently uploaded documents across your knowledge bases
            </p>
          </div>

          {statsLoading ? (
            <p className="py-8 text-center text-text-secondary">
              Loading documents...
            </p>
          ) : recentDocuments.length === 0 ? (
            <div className="py-10 text-center">
              <FileText
                size={42}
                className="mx-auto mb-3 text-gray-300"
              />

              <h4 className="font-semibold text-text-primary">
                No documents uploaded yet
              </h4>

              <p className="mt-2 text-sm text-text-secondary">
                Your uploaded documents will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">

              {recentDocuments.map((document) => (
                <button
                  key={document.id}
                  type="button"
                  onClick={() =>
                    navigate(
                      `/knowledge-bases/${document.knowledge_base_id}/documents`
                    )
                  }
                  className="group flex w-full items-center justify-between gap-4 rounded-xl px-3 py-4 text-left transition-all duration-300 hover:bg-surface-muted"
                >

                  <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md">
                      <FileText size={21} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-medium text-text-primary">
                        {document.filename}
                      </p>

                      <p className="mt-1 truncate text-xs text-text-secondary">
                        {document.knowledgeBaseName}
                        {" · "}
                        {new Date(document.created_at).toLocaleDateString()}
                      </p>
                    </div>

                  </div>

                  <ArrowRight
                    size={19}
                    className="shrink-0 text-text-secondary transition-all duration-300 group-hover:translate-x-1 group-hover:text-primary"
                  />

                </button>
              ))}

            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default Dashboard;
