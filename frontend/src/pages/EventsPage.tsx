import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Calendar, MapPin, RotateCcw, Search, Ticket, Users } from "lucide-react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { BookModal } from "../components/BookModal";
import type { EventItem, SearchFilters } from "../types";

interface EventsPageProps {
  onRequireAuth: () => void;
  onGoToBookings: () => void;
}

const CATEGORIES = ["", "Music", "Tech", "Comedy", "Art", "Sports"];

const EMPTY_FILTERS: SearchFilters = {
  name: "",
  category: "",
  venue: "",
  minPrice: "",
  maxPrice: "",
  date: "",
};

export function EventsPage({ onRequireAuth, onGoToBookings }: EventsPageProps) {
  const { user } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<SearchFilters>(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  const loadEvents = async (activeFilters?: SearchFilters) => {
    setLoading(true);
    setError("");
    try {
      const f = activeFilters ?? filters;
      const hasFilters = Boolean(
        f.name || f.category || f.venue || f.minPrice || f.maxPrice || f.date
      );
      const data = hasFilters
        ? await api.searchEvents(f)
        : await api.getEvents(false);
      setEvents(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadEvents(EMPTY_FILTERS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    void loadEvents(filters);
  };

  const handleReset = () => {
    setFilters(EMPTY_FILTERS);
    void loadEvents(EMPTY_FILTERS);
  };

  const handleBookClick = (event: EventItem) => {
    if (!user) {
      onRequireAuth();
      return;
    }
    setSelectedEvent(event);
  };

  const handleBooked = (eventName: string, tickets: number) => {
    setSuccessMsg(`Booked ${tickets} ticket(s) for ${eventName}!`);
    void loadEvents();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Upcoming Events</h1>
          <p className="text-sm text-slate-600">
            Browse upcoming events, filter by category, venue, price, or date,
            and book seats instantly.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span className="font-medium">{successMsg}</span>
          <div className="flex items-center gap-3">
            <button
              onClick={onGoToBookings}
              className="font-semibold text-emerald-700 underline hover:text-emerald-900 cursor-pointer"
            >
              View My Bookings
            </button>
            <button
              onClick={() => setSuccessMsg("")}
              className="text-xs text-emerald-600 hover:text-emerald-900 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* 5-Criteria Search Form */}
      <form
        onSubmit={handleSearch}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <input
            type="text"
            placeholder="Event name..."
            value={filters.name || ""}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />

          <select
            value={filters.category || ""}
            onChange={(e) =>
              setFilters({ ...filters, category: e.target.value })
            }
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat || "all"} value={cat}>
                {cat || "All Categories"}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Venue / City..."
            value={filters.venue || ""}
            onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />

          <input
            type="number"
            min={0}
            placeholder="Min ₹"
            value={filters.minPrice || ""}
            onChange={(e) =>
              setFilters({ ...filters, minPrice: e.target.value })
            }
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />

          <input
            type="number"
            min={0}
            placeholder="Max ₹"
            value={filters.maxPrice || ""}
            onChange={(e) =>
              setFilters({ ...filters, maxPrice: e.target.value })
            }
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />

          <input
            type="date"
            value={filters.date || ""}
            onChange={(e) => setFilters({ ...filters, date: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="mt-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            <Search className="h-4 w-4" />
            <span>Search</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-500">
          Loading events...
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <p className="text-base font-semibold text-slate-700">
            No upcoming events matched your criteria.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your filters to view all upcoming events.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => {
            const isPast = new Date(event.dateTime) <= new Date();
            const isSoldOut = event.seatsAvailable <= 0;
            const disabled = isPast || isSoldOut;

            return (
              <div
                key={event.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                      {event.category}
                    </span>
                    <span className="font-mono text-xs text-slate-400">
                      {event.eventCode}
                    </span>
                  </div>

                  <h2 className="mt-3 text-lg font-bold text-slate-900">
                    {event.name}
                  </h2>

                  <div className="mt-3 space-y-1.5 text-sm text-slate-600">
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                      <span>{event.venue}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                      <span>{new Date(event.dateTime).toLocaleString()}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Users className="h-4 w-4 shrink-0 text-slate-400" />
                      <span
                        className={
                          isSoldOut
                            ? "font-semibold text-red-600"
                            : event.seatsAvailable <= 5
                            ? "font-semibold text-amber-600"
                            : "text-slate-600"
                        }
                      >
                        {isSoldOut
                          ? "Sold Out"
                          : `${event.seatsAvailable} seats left`}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-xs text-slate-400">Ticket Price</p>
                    <p className="text-lg font-bold text-slate-900">
                      ₹{event.ticketPrice}
                    </p>
                  </div>

                  <button
                    disabled={disabled}
                    onClick={() => handleBookClick(event)}
                    className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                      disabled
                        ? "cursor-not-allowed bg-slate-100 text-slate-400"
                        : "cursor-pointer bg-indigo-600 text-white hover:bg-indigo-700"
                    }`}
                  >
                    <Ticket className="h-4 w-4" />
                    <span>
                      {isPast
                        ? "Started"
                        : isSoldOut
                        ? "Sold Out"
                        : user
                        ? "Book Now"
                        : "Sign In to Book"}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <BookModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onBooked={handleBooked}
      />
    </div>
  );
}