import { useState } from "react";
import type { FormEvent } from "react";
import { Ticket, X } from "lucide-react";
import { api } from "../services/api";
import type { EventItem } from "../types";

interface BookModalProps {
  event: EventItem | null;
  onClose: () => void;
  onBooked: (eventName: string, tickets: number) => void;
}

export function BookModal({ event, onClose, onBooked }: BookModalProps) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!event) return null;

  const maxAllowed = Math.min(10, event.seatsAvailable);
  const totalPrice = (event.ticketPrice * tickets).toFixed(2);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await api.bookTickets(event.id, tickets);
      onBooked(event.name, tickets);
      setTickets(1);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Booking failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ticket className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Book Tickets</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-4 rounded-xl bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
            {event.eventCode} · {event.category}
          </p>
          <h3 className="mt-1 text-base font-bold text-slate-900">
            {event.name}
          </h3>
          <p className="mt-1 text-sm text-slate-600">{event.venue}</p>
          <p className="mt-1 text-xs text-slate-500">
            {new Date(event.dateTime).toLocaleString()}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Number of Tickets (Max {maxAllowed})
            </label>
            <input
              type="number"
              min={1}
              max={maxAllowed}
              required
              value={tickets}
              onChange={(e) => setTickets(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <p className="mt-1 text-xs text-slate-500">
              {event.seatsAvailable} seat(s) currently remaining · ₹
              {event.ticketPrice} per ticket
            </p>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3">
            <span className="text-sm font-medium text-indigo-900">
              Total Price
            </span>
            <span className="text-lg font-bold text-indigo-700">
              ₹{totalPrice}
            </span>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="w-1/2 rounded-lg border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || maxAllowed < 1}
              className="w-1/2 rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? "Booking..." : "Confirm Booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}