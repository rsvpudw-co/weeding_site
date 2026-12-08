import { RotateCcw, Filter } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function FilterBar({
  searchQuery = "",
  sideFilter = "All",
  setSideFilter,
  rsvpFilter = "All",
  setRsvpFilter,
  idCardFilter = "All",
  setIdCardFilter,
  callAttemptsFilter = "All",
  setCallAttemptsFilter,
  onResetFilters,
  resultCount = 0,
}) {
  const { isViewOnly } = useAuth();

  const hasActiveFilters =
    Boolean(searchQuery?.trim()) ||
    sideFilter !== "All" ||
    rsvpFilter !== "All" ||
    idCardFilter !== "All" ||
    callAttemptsFilter !== "All";

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-2.5 sm:px-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 shadow-2xs">
      {/* Left: Segmented Side Pills + Filter Label */}
      <div className="flex items-center gap-2.5 flex-wrap">
        <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-slate-500 pr-1">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span>Filters</span>
        </div>

        {/* Segmented Side Filter */}
        <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/70 text-xs">
          {[
            { value: "All", label: "All Sides" },
            { value: "Groom", label: "Groom", dot: "bg-sky-500" },
            { value: "Bride", label: "Bride", dot: "bg-rose-500" },
          ].map((opt) => {
            const active = sideFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSideFilter(opt.value)}
                className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {opt.dot && <span className={`w-1.5 h-1.5 rounded-full ${opt.dot}`} />}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Select Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={rsvpFilter}
            onChange={(e) => setRsvpFilter(e.target.value)}
            aria-label="Filter by RSVP status"
            className="bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15 focus:border-[#1E3A8A] cursor-pointer"
          >
            <option value="All">RSVP: All</option>
            <option value="Confirmed">RSVP: Confirmed</option>
            <option value="Pending">RSVP: Pending</option>
            <option value="Declined">RSVP: Regrets</option>
          </select>

          {setIdCardFilter && (
            <select
              value={idCardFilter}
              onChange={(e) => setIdCardFilter(e.target.value)}
              aria-label="Filter by ID card status"
              className="bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15 focus:border-[#1E3A8A] cursor-pointer"
            >
              <option value="All">ID Card: All</option>
              <option value="Yes">ID Card: Received</option>
              <option value="No">ID Card: Pending</option>
            </select>
          )}

          {!isViewOnly && (
            <select
              value={callAttemptsFilter}
              onChange={(e) => setCallAttemptsFilter(e.target.value)}
              aria-label="Filter by call attempts"
              className="bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15 focus:border-[#1E3A8A] cursor-pointer"
            >
              <option value="All">Calls: All</option>
              <option value="0">Calls: Not Called (0)</option>
              <option value="1">Calls: 1st Call</option>
              <option value="2">Calls: 2nd Call</option>
              <option value="3+">Calls: 3+ Calls</option>
            </select>
          )}
        </div>
      </div>

      {/* Right: Active Result Count & Reset */}
      <div className="flex items-center justify-between lg:justify-end gap-2.5 text-xs">
        {hasActiveFilters && onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}

        <span className="text-[11px] font-medium text-slate-500 tabular-nums">
          <strong className="font-bold text-slate-800">{resultCount}</strong>{" "}
          {resultCount === 1 ? "guest" : "guests"} shown
        </span>
      </div>
    </div>
  );
}
