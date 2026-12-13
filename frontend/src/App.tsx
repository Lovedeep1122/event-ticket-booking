import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Navbar } from "./components/Navbar";
import { AuthModal } from "./components/AuthModal";
import type { PageTab } from "./types";

function AppShell() {
  const { user } = useAuth();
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
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            {activeTab === "events" && "Upcoming Events"}
            {activeTab === "bookings" && "My Bookings"}
            {activeTab === "admin" && "Admin Event Management"}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {user
              ? `Signed in as ${user.name} (${user.role}). Ready for feature views.`
              : "Sign in or register to book tickets and view your bookings."}
          </p>
        </div>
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