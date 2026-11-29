
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, FileText, Loader2 } from "lucide-react";
import mammoth from "mammoth";
import DOMPurify from "dompurify";

import { getDocumentFile } from "../services/documentService";

function DocumentPreview() {
  const { documentId } = useParams<{ documentId: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [docxHtml, setDocxHtml] = useState("");

  useEffect(() => {
    let objectUrl = "";

    const loadDocument = async () => {
      try {
        if (!documentId || !Number.isInteger(Number(documentId))) {
          throw new Error("Invalid document ID.");
        }

        setLoading(true);
        setError("");

        const blob = await getDocumentFile(Number(documentId));

        if (blob.type === "application/pdf") {
          objectUrl = URL.createObjectURL(blob);
          setPdfUrl(objectUrl);
        } else if (
          blob.type ===
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ) {
          const arrayBuffer = await blob.arrayBuffer();

          const result = await mammoth.convertToHtml({
            arrayBuffer,
          });

          const safeHtml = DOMPurify.sanitize(result.value);
          setDocxHtml(safeHtml);
        } else {
          throw new Error("Unsupported document format.");
        }
      } catch (err: any) {
        setError(
          err.response?.data?.detail ||
            err.message ||
            "Unable to load the document."
        );
      } finally {
        setLoading(false);
      }
    };

    loadDocument();

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [documentId]);

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="flex items-center gap-3 border-b bg-white px-5 py-4 shadow-sm">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100"
          aria-label="Go back"
        >
          <ArrowLeft size={21} />
        </button>

        <FileText size={22} className="text-blue-600" />

        <h1 className="text-lg font-semibold text-gray-900">
          Document Preview
        </h1>
      </header>

      {loading ? (
        <div className="flex min-h-[70vh] items-center justify-center gap-3 text-gray-600">
          <Loader2 className="animate-spin text-blue-600" size={25} />
          Loading document...
        </div>
      ) : error ? (
        <div className="mx-auto mt-12 max-w-xl rounded-xl bg-white p-8 text-center shadow-sm">
          <p className="text-red-600">{error}</p>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      ) : pdfUrl ? (
        <iframe
          src={pdfUrl}
          title="PDF Document Preview"
          className="h-[calc(100vh-65px)] w-full"
        />
      ) : (
        <main className="mx-auto my-8 max-w-4xl rounded-xl bg-white p-6 shadow-sm sm:p-10">
          <article
            className="break-words text-gray-800 [&_h1]:mb-4 [&_h1]:mt-6 [&_h1]:text-3xl [&_h1]:font-bold [&_h2]:mb-3 [&_h2]:mt-5 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:text-xl [&_h3]:font-semibold [&_p]:mb-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_table]:mb-4 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:p-2 [&_th]:border [&_th]:bg-gray-100 [&_th]:p-2"
            dangerouslySetInnerHTML={{ __html: docxHtml }}
          />
        </main>
      )}
    </div>
  );
}

export default DocumentPreview;
