import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Pencil, Plus, PlusCircle, Trash2 } from "lucide-react";
import { api } from "../services/api";
import type { CreateEventPayload, EventItem } from "../types";

const EMPTY_FORM = {
  eventCode: "",
  name: "",
  venue: "",
  category: "Music",
  dateTime: "",
  ticketPrice: "500",
  seatsAvailable: "50",
};

function toLocalDateTimeInput(isoString: string): string {
  const date = new Date(isoString);
  const offsetMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

export function AdminPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [seatInputs, setSeatInputs] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const loadAllEvents = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getEvents(true);
      setEvents(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAllEvents();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);

    const payload: CreateEventPayload = {
      eventCode: form.eventCode.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category.trim(),
      dateTime: new Date(form.dateTime).toISOString(),
      ticketPrice: Number(form.ticketPrice),
      seatsAvailable: Number(form.seatsAvailable),
    };

    try {
      if (editingId) {
        await api.updateEvent(editingId, payload);
        setNotice(`Updated "${payload.name}".`);
      } else {
        await api.createEvent(payload);
        setNotice(`Created "${payload.name}".`);
      }
      resetForm();
      await loadAllEvents();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save event");
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (event: EventItem) => {
    setEditingId(event.id);
    setForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: toLocalDateTimeInput(event.dateTime),
      ticketPrice: String(event.ticketPrice),
      seatsAvailable: String(event.seatsAvailable),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (event: EventItem) => {
    if (!window.confirm(`Delete "${event.name}"? This cannot be undone.`)) {
      return;
    }
    setError("");
    setNotice("");
    try {
      await api.deleteEvent(event.id);
      setNotice(`Deleted "${event.name}".`);
      if (editingId === event.id) resetForm();
      await loadAllEvents();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete event");
    }
  };

  const handleAddSeats = async (eventId: string) => {
    const amount = Number(seatInputs[eventId] || 0);
    if (!Number.isInteger(amount) || amount < 1) {
      setError("Enter a positive whole number of seats to add.");
      return;
    }

    setError("");
    setNotice("");
    try {
      const updated = await api.addSeats(eventId, amount);
      setNotice(
        `Added ${amount} seat(s) to "${updated.name}" (Total available: ${updated.seatsAvailable}).`
      );
      setSeatInputs((prev) => ({ ...prev, [eventId]: "" }));
      await loadAllEvents();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to add seats");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Admin Event Management
        </h1>
        <p className="text-sm text-slate-600">
          Create new events, update schedules or prices, allocate additional
          seats, or remove events.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      {/* Create / Edit Event Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {editingId ? "Edit Event" : "Create New Event"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-sm font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Event Code
            </label>
            <input
              type="text"
              required
              placeholder="EVT-2027-09"
              value={form.eventCode}
              onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Event Name
            </label>
            <input
              type="text"
              required
              placeholder="Summer Rock Festival"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Venue
            </label>
            <input
              type="text"
              required
              placeholder="Salt Lake Stadium, Kolkata"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="Music">Music</option>
              <option value="Tech">Tech</option>
              <option value="Comedy">Comedy</option>
              <option value="Art">Art</option>
              <option value="Sports">Sports</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Date & Time
            </label>
            <input
              type="datetime-local"
              required
              value={form.dateTime}
              onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Price (₹)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                required
                value={form.ticketPrice}
                onChange={(e) =>
                  setForm({ ...form, ticketPrice: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Seats
              </label>
              <input
                type="number"
                min={0}
                required
                value={form.seatsAvailable}
                onChange={(e) =>
                  setForm({ ...form, seatsAvailable: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>
              {submitting
                ? "Saving..."
                : editingId
                ? "Update Event"
                : "Create Event"}
            </span>
          </button>
        </div>
      </form>

      {/* Events Management Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-bold text-slate-900">
            All Events ({events.length})
          </h2>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Loading events...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Date & Venue</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Seats</th>
                  <th className="px-4 py-3">Add Seats</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {events.map((event) => (
                  <tr key={event.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">
                        {event.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {event.eventCode} · {event.category}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-slate-700">
                        {new Date(event.dateTime).toLocaleString()}
                      </p>
                      <p className="text-xs text-slate-500">{event.venue}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800">
                      ₹{event.ticketPrice}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800">
                      {event.seatsAvailable}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={1}
                          placeholder="+10"
                          value={seatInputs[event.id] || ""}
                          onChange={(e) =>
                            setSeatInputs((prev) => ({
                              ...prev,
                              [event.id]: e.target.value,
                            }))
                          }
                          className="w-20 rounded-md border border-slate-300 px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddSeats(event.id)}
                          className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                        >
                          <PlusCircle className="h-3.5 w-3.5" />
                          <span>Add</span>
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(event)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                          title="Edit Event"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(event)}
                          className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Delete Event"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}