import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Navbar } from "./components/Navbar";
import { AuthModal } from "./components/AuthModal";
import { EventsPage } from "./pages/EventsPage";
import { MyBookingsPage } from "./pages/MyBookingsPage";
import { AdminPage } from "./pages/AdminPage";
import type { PageTab } from "./types";

function AppShell() {
  const { user, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<PageTab>("events");
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAuth={() => setAuthOpen(true)}
      />

      <main className="mx-auto max-w-6xl px-4 py-8">
        {activeTab === "events" && (
          <EventsPage
            onRequireAuth={() => setAuthOpen(true)}
            onGoToBookings={() => setActiveTab("bookings")}
          />
        )}

        {activeTab === "bookings" && user && <MyBookingsPage />}

        {activeTab === "admin" && isAdmin && <AdminPage />}
      </main>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}