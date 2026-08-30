import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";

// Auth Pages
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

// Dashboard Pages
import Aow from "./pages/Aow";
import Tow from "./pages/Tow";
import Project from "./pages/Project";
import Company from "./pages/Company";
import Foreman from "./pages/Foreman";
import City from "./pages/City";
import Manager from "./pages/Manager";
import Status from "./pages/Status";
import Preorder from "./pages/Preorder";
import Release from "./pages/Release";
import Note from "./pages/Note";
import Unit from "./pages/Unit";
import Sow from "./pages/Sow";
import SpkManager from "./pages/SpkManagers";
import SpkPending from "./pages/SpkPendings";
import SpkRelease from "./pages/SpkRelease";
import SpkClose from "./pages/SpkClose";
import SpkByba from "./pages/SpkByBa";
import SpkReleaseyofc from "./pages/SpkReleaseYofc";

// Komponen Helper untuk Proteksi Route
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("user_token");
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  // Cek apakah user sedang di halaman login/register agar Sidebar tidak muncul
  const isAuthPage = ["/login", "/register"].includes(window.location.pathname);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes: Tidak pakai Sidebar */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected Routes: Pakai Layout Sidebar */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div className="flex h-screen bg-[#F3F4F6] font-sans antialiased">
                <Sidebar />
                <div className="flex-1 p-4 md:p-8 overflow-auto">
                  <Routes>
                    {/* Default path setelah login */}
                    <Route path="/" element={<Navigate to="/spk-managers" />} />

                    <Route path="/spk-pendings" element={<SpkPending />} />
                    <Route path="/spk-managers" element={<SpkManager />} />
                    <Route path="/spk-releaseds" element={<SpkRelease />} />
                    <Route path="/spk-closeds" element={<SpkClose />} />
                    <Route path="/spk-byba" element={<SpkByba />} />
                    <Route
                      path="/spk-releasedsyofc"
                      element={<SpkReleaseyofc />}
                    />
                    <Route path="/Aow" element={<Aow />} />
                    <Route path="/Tow" element={<Tow />} />
                    <Route path="/Project" element={<Project />} />
                    <Route path="/Company" element={<Company />} />
                    <Route path="/Foreman" element={<Foreman />} />
                    <Route path="/City" element={<City />} />
                    <Route path="/Manager" element={<Manager />} />
                    <Route path="/Status" element={<Status />} />
                    <Route path="/Preorder" element={<Preorder />} />
                    <Route path="/Release" element={<Release />} />
                    <Route path="/Note" element={<Note />} />
                    <Route path="/Unit" element={<Unit />} />
                    <Route path="/Sow" element={<Sow />} />

                    {/* 404 Not Found - Redirect ke Dashboard */}
                    <Route path="*" element={<Navigate to="/spk-managers" />} />
                  </Routes>
                </div>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
