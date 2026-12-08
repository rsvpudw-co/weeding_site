import { useState, useEffect, useRef } from "react";
import {
  Users,
  CheckCircle2,
  Clock,
  XCircle,
  FileCheck2,
  Plane,
  Split,
} from "lucide-react";
import { animateStaggerIn } from "../utils/animations";

export default function StatsCards({
  stats,
  activeRsvpFilter = "All",
  activeIdCardFilter = "All",
  onQuickFilter,
}) {
  const gridRef = useRef(null);
  const [showSideSplit, setShowSideSplit] = useState(false);

  useEffect(() => {
    if (gridRef.current) {
      animateStaggerIn(gridRef.current.children, {
        y: 12,
        scale: 0.98,
        duration: 0.35,
        stagger: 0.04,
      });
    }
  }, []);

  const totalRegistered = stats?.totalRegistered ?? 0;
  const groomTotal = stats?.groomSideCount ?? 0;
  const brideTotal = stats?.brideSideCount ?? 0;

  const rsvpConfirmed = stats?.rsvpConfirmed ?? 0;
  const groomConfirmed = stats?.groomRsvpConfirmed ?? 0;
  const brideConfirmed = stats?.brideRsvpConfirmed ?? 0;
  const rsvpRate = totalRegistered > 0 ? Math.round((rsvpConfirmed / totalRegistered) * 100) : 0;

  const rsvpPending = stats?.rsvpPending ?? 0;
  const groomPending = stats?.groomRsvpPending ?? 0;
  const bridePending = stats?.brideRsvpPending ?? 0;
  const rsvpPendingRate = totalRegistered > 0 ? Math.round((rsvpPending / totalRegistered) * 100) : 0;

  const rsvpDeclined = stats?.rsvpDeclined ?? 0;
  const groomDeclined = stats?.groomRsvpDeclined ?? 0;
  const brideDeclined = stats?.brideRsvpDeclined ?? 0;
  const rsvpDeclinedRate = totalRegistered > 0 ? Math.round((rsvpDeclined / totalRegistered) * 100) : 0;

  const idCardReceived = stats?.idCardReceived ?? 0;
  const groomIdReceived = stats?.groomIdCardReceived ?? 0;
  const brideIdReceived = stats?.brideIdCardReceived ?? 0;
  const idCardRate = totalRegistered > 0 ? Math.round((idCardReceived / totalRegistered) * 100) : 0;

  const flightDetailsReceived = stats?.flightDetailsReceived ?? stats?.arrivalSetCount ?? 0;
  const groomFlightReceived = stats?.groomFlightDetailsReceived ?? stats?.groomArrivalSet ?? 0;
  const brideFlightReceived = stats?.brideFlightDetailsReceived ?? stats?.brideArrivalSet ?? 0;
  const flightRate = totalRegistered > 0 ? Math.round((flightDetailsReceived / totalRegistered) * 100) : 0;

  const cards = [
    {
      key: "total",
      label: "Total Guests",
      value: totalRegistered,
      badge: "All",
      groom: groomTotal,
      bride: brideTotal,
      icon: Users,
      iconClass: "bg-slate-100 text-slate-700 border-slate-200",
      valueClass: "text-slate-900",
      badgeClass: "bg-slate-100 text-slate-600 border-slate-200",
      activeRing:
        activeRsvpFilter === "All" && activeIdCardFilter === "All"
          ? "border-slate-300"
          : "border-slate-200/90",
      onClick: onQuickFilter ? () => onQuickFilter({ rsvp: "All", idCard: "All" }) : undefined,
    },
    {
      key: "confirmed",
      label: "Confirmed",
      value: rsvpConfirmed,
      badge: `${rsvpRate}%`,
      groom: groomConfirmed,
      bride: brideConfirmed,
      icon: CheckCircle2,
      iconClass: "bg-emerald-50 text-emerald-600 border-emerald-200/80",
      valueClass: "text-emerald-700",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      activeRing:
        activeRsvpFilter === "Confirmed"
          ? "border-emerald-500 ring-2 ring-emerald-500/15"
          : "border-slate-200/90 hover:border-emerald-300",
      onClick: onQuickFilter
        ? () => onQuickFilter({ rsvp: activeRsvpFilter === "Confirmed" ? "All" : "Confirmed" })
        : undefined,
    },
    {
      key: "pending",
      label: "Pending",
      value: rsvpPending,
      badge: `${rsvpPendingRate}%`,
      groom: groomPending,
      bride: bridePending,
      icon: Clock,
      iconClass: "bg-amber-50 text-amber-600 border-amber-200/80",
      valueClass: "text-amber-700",
      badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
      activeRing:
        activeRsvpFilter === "Pending"
          ? "border-amber-500 ring-2 ring-amber-500/15"
          : "border-slate-200/90 hover:border-amber-300",
      onClick: onQuickFilter
        ? () => onQuickFilter({ rsvp: activeRsvpFilter === "Pending" ? "All" : "Pending" })
        : undefined,
    },
    {
      key: "regrets",
      label: "Regrets",
      value: rsvpDeclined,
      badge: `${rsvpDeclinedRate}%`,
      groom: groomDeclined,
      bride: brideDeclined,
      icon: XCircle,
      iconClass: "bg-rose-50 text-rose-600 border-rose-200/80",
      valueClass: "text-rose-600",
      badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
      activeRing:
        activeRsvpFilter === "Declined"
          ? "border-rose-500 ring-2 ring-rose-500/15"
          : "border-slate-200/90 hover:border-rose-300",
      onClick: onQuickFilter
        ? () => onQuickFilter({ rsvp: activeRsvpFilter === "Declined" ? "All" : "Declined" })
        : undefined,
    },
    {
      key: "idcard",
      label: "ID Cards",
      value: idCardReceived,
      badge: `${idCardRate}%`,
      groom: groomIdReceived,
      bride: brideIdReceived,
      icon: FileCheck2,
      iconClass: "bg-indigo-50 text-indigo-600 border-indigo-200/80",
      valueClass: "text-indigo-700",
      badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
      activeRing:
        activeIdCardFilter === "Yes"
          ? "border-indigo-500 ring-2 ring-indigo-500/15"
          : "border-slate-200/90 hover:border-indigo-300",
      onClick: onQuickFilter
        ? () => onQuickFilter({ idCard: activeIdCardFilter === "Yes" ? "All" : "Yes" })
        : undefined,
    },
    {
      key: "flight",
      label: "Travel Logged",
      value: flightDetailsReceived,
      badge: `${flightRate}%`,
      groom: groomFlightReceived,
      bride: brideFlightReceived,
      icon: Plane,
      iconClass: "bg-sky-50 text-sky-600 border-sky-200/80",
      valueClass: "text-sky-700",
      badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
      activeRing: "border-slate-200/90",
    },
  ];

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Guest Overview
          </span>
          {onQuickFilter && (
            <span className="hidden sm:inline text-[11px] text-slate-400">
              &middot; Click a status card to filter
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowSideSplit((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
            showSideSplit
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-white text-slate-600 hover:text-slate-900 border-slate-200 hover:bg-slate-50"
          }`}
        >
          <Split className="w-3 h-3" />
          <span>{showSideSplit ? "Hide Side Split" : "Groom / Bride Split"}</span>
        </button>
      </div>

      <div ref={gridRef} className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
        {cards.map((card) => {
          const Icon = card.icon;
          const Tag = card.onClick ? "button" : "div";
          return (
            <Tag
              key={card.key}
              type={card.onClick ? "button" : undefined}
              onClick={card.onClick}
              className={`bg-white border ${card.activeRing} rounded-2xl p-3.5 flex flex-col justify-between text-left shadow-2xs transition-all ${
                card.onClick ? "cursor-pointer hover:shadow-sm active:scale-[0.99]" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-2 w-full">
                <div className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${card.iconClass}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border tabular-nums ${card.badgeClass}`}>
                  {card.badge}
                </span>
              </div>

              <div className="mt-3">
                <p className="text-[11px] font-medium text-slate-500">{card.label}</p>
                <p className={`text-2xl font-bold leading-tight mt-0.5 tabular-nums ${card.valueClass}`}>
                  {card.value}
                </p>
              </div>

              {showSideSplit && (
                <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] w-full animate-fadeIn">
                  <span className="text-slate-500 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                    G: <strong className="text-slate-800 tabular-nums">{card.groom}</strong>
                  </span>
                  <span className="text-slate-500 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    B: <strong className="text-slate-800 tabular-nums">{card.bride}</strong>
                  </span>
                </div>
              )}
            </Tag>
          );
        })}
      </div>
    </div>
  );
}
