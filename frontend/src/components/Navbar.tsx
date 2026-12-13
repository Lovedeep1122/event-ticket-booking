import { Calendar, LogIn, LogOut, ShieldCheck, Ticket } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import type { PageTab } from "../types";

interface NavbarProps {
  activeTab: PageTab;
  onSelectTab: (tab: PageTab) => void;
  onOpenAuth: () => void;
}

export function Navbar({ activeTab, onSelectTab, onOpenAuth }: NavbarProps) {
  const { user, isAdmin, logout } = useAuth();

  const tabClass = (tab: PageTab) =>
    `flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition cursor-pointer ${
      activeTab === tab
        ? "bg-indigo-600 text-white"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <button
          onClick={() => onSelectTab("events")}
          className="flex items-center gap-2 text-lg font-bold text-slate-900 cursor-pointer"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Ticket className="h-5 w-5" />
          </span>
          <span>EventBook</span>
        </button>

        <nav className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => onSelectTab("events")}
            className={tabClass("events")}
          >
            <Calendar className="h-4 w-4" />
            <span>Events</span>
          </button>

          {user && (
            <button
              onClick={() => onSelectTab("bookings")}
              className={tabClass("bookings")}
            >
              <Ticket className="h-4 w-4" />
              <span>My Bookings</span>
            </button>
          )}

          {isAdmin && (
            <button
              onClick={() => onSelectTab("admin")}
              className={tabClass("admin")}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Admin</span>
            </button>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-slate-800">
                  {user.name}
                </p>
                <p className="text-xs text-slate-500">{user.role}</p>
              </div>
              <button
                onClick={() => {
                  logout();
                  onSelectTab("events");
                }}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}