
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import KnowledgeBases from "./pages/KnowledgeBases";
import Documents from "./pages/Documents";
import DocumentPreview from "./pages/DocumentPreview";
import Settings from "./pages/Settings";
import Chat from "./pages/Chat";

import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/knowledge-bases" element={<KnowledgeBases />} />
            <Route path="/settings" element={<Settings />} />

            {/* Standalone pages */}
            <Route path="/documents" element={<Documents />} />
            <Route
              path="/documents/:documentId/preview"
              element={<DocumentPreview />}
            />
            <Route path="/chat" element={<Chat />} />

            {/* Direct access to a specific knowledge base */}
            <Route
              path="/knowledge-bases/:id/documents"
              element={<Documents />}
            />
            <Route
              path="/knowledge-bases/:id/chat"
              element={<Chat />}
            />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
