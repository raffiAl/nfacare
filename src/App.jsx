import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import PublicTransparency from "./pages/PublicTransparency";
import DonationForm from "./components/DonationForm";
import AdminDashboard from "./pages/AdminDashboard";

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900">
        <header className="border-b bg-white">
          <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
            <NavLink className="font-bold text-lg" to="/">
              Kas Donasi Terbuka
            </NavLink>
            <nav className="flex items-center gap-4 text-sm">
              <NavLink
                end
                to="/"
                className={({ isActive }) =>
                  isActive
                    ? "font-semibold underline"
                    : "text-gray-600 hover:text-black"
                }
              >
                Transparansi
              </NavLink>
              <NavLink
                to="/donasi"
                className={({ isActive }) =>
                  isActive
                    ? "font-semibold underline"
                    : "text-gray-600 hover:text-black"
                }
              >
                Donasi
              </NavLink>
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  isActive
                    ? "font-semibold underline"
                    : "text-gray-600 hover:text-black"
                }
              >
                Admin
              </NavLink>
            </nav>
          </div>
        </header>

        <main className="flex-1">
          <Routes>
            <Route path="/" element={<PublicTransparency />} />
            <Route path="/donasi" element={<DonationForm />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="*" element={<PublicTransparency />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
