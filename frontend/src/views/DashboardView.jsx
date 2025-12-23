import React, { useState, useEffect } from "react";
import api from "../api/client";
import { useTheme } from "../context/ThemeContext";
import { useMember } from "../context/MemberContext";
import { useSessions } from "../hooks/useSessions";
import { usePersonalTraining } from "../hooks/usePersonalTraining";
import { useSauna } from "../hooks/useSauna";
import { useIceBath } from "../hooks/useIceBath";
import { useNavigate } from "react-router-dom";


import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import SlideOver from "../components/ui/SlideOver";


import {
  TrendingUp,
  Clock,
  Flame,
  Star,
  ChevronRight,
  Droplets,
  Wind,
  Dumbbell,
  Calendar,
  XCircle,
  Loader2,
  AlertCircle
} from "lucide-react";

const canCancelBooking = (status) => ["pending", "accepted", "reschedule_pending"].includes(status);

export default function DashboardView() {
  const { member } = useMember();
  const navigate = useNavigate();
  const firstName = member?.name?.split(" ")[0] || "Member";


  const [membershipData, setMembershipData] = useState(null);
  const [membershipLoading, setMembershipLoading] = useState(true);

  useEffect(() => {
    const fetchMembership = async () => {
      try {
        const res = await api.get("/profile");
        if (res.data.success) setMembershipData(res.data.data.membership);
      } catch (error) {
        console.error("Failed to fetch membership", error);
      } finally {
        setMembershipLoading(false);
      }
    };
    fetchMembership();
  }, []);

  const { upcoming, sessionHistory, loading: sessionsLoading } = useSessions();
  const { plan: ptPlan, loading: ptLoading } = usePersonalTraining();

  const {
    plan: saunaPlan, bookings: saunaBookings, bookSlot: bookSauna,
    cancelBooking: cancelSauna, respondToReschedule: respondSauna
  } = useSauna();

  const {
    plan: icePlan, bookings: iceBookings, bookSlot: bookIceBath
  } = useIceBath();


  const getUnifiedSchedule = () => {
    const combined = [];

    // Add PT Sessions
    if (upcoming) {
      upcoming.forEach(s => {
        combined.push({
          id: s.id,
          type: 'pt',
          title: s.title || "PT Session",
          // Normalize date/time fields
          date: s.date || s.startTime,
          timeLabel: s.timeLabel || s.time,
          status: s.status,
          // UI Config
          icon: <Calendar className="w-6 h-6 text-primary" />,
          bgClass: "bg-primary/10",
          actionLabel: "View",
          action: () => navigate("/dashboard/pt")
        });
      });
    }


    const wellness = [...(saunaBookings || []), ...(iceBookings || [])];
    wellness.forEach(b => {
      if (b.status !== 'rejected' && b.status !== 'cancelled') {
        const isIce = b.service?.type === 'icebath' || b.productName?.includes('ice');
        combined.push({
          id: b.id,
          type: 'wellness',
          title: b.service?.productName || (isIce ? "Ice Bath" : "Sauna"),
          date: b.dateOfBooking || b.rawStart,
          timeLabel: b.timeOfBooking,
          status: b.status,
          // UI Config
          icon: isIce ? <Droplets className="w-6 h-6 text-blue-500" /> : <Flame className="w-6 h-6 text-destructive" />,
          bgClass: isIce ? "bg-blue-500/10" : "bg-destructive/10",
          actionLabel: b.status === 'reschedule_pending' ? "Respond" : "Manage",
          action: () => setSelectedBooking(b)
        });
      }
    });


    return combined.sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 5);
  };

  const unifiedSchedule = getUnifiedSchedule();


  const sessionsUsed = ptPlan?.usedSlots ?? 0;
  const sessionsLeft = ptPlan?.remainingSlots ?? 0;
  const saunaLeft = saunaPlan?.remainingSlots ?? 0;
  const iceLeft = icePlan?.remainingSlots ?? 0;


  const [historyOpen, setHistoryOpen] = useState(false);
  const [wellnessType, setWellnessType] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [bookingLoading, setBookingLoading] = useState(false);


  const [selectedBooking, setSelectedBooking] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [respondLoading, setRespondLoading] = useState(false);


  const formatDate = (dateVal) => {
    if (!dateVal) return "N/A";
    if (dateVal._seconds) return new Date(dateVal._seconds * 1000).toLocaleDateString("en-IN", { day: '2-digit', month: 'short' });
    const d = new Date(dateVal);
    return Number.isNaN(d.getTime()) ? dateVal : d.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short" });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "accepted": return "bg-green-100 text-green-700 border-green-200";
      case "completed": return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "rejected": return "bg-red-100 text-red-700 border-red-200";
      case "reschedule_pending": return "bg-orange-100 text-orange-700 border-orange-200";
      default: return "bg-yellow-100 text-yellow-700 border-yellow-200";
    }
  };


  const handleBooking = async () => {
    if (!selectedSlot || !selectedDate) return;
    setBookingLoading(true);
    let result;
    if (wellnessType === "sauna") result = await bookSauna(selectedDate, selectedSlot);
    else if (wellnessType === "icebath") result = await bookIceBath(selectedDate, selectedSlot);

    setBookingLoading(false);
    if (result.success) {
      alert("✅ " + result.message);
      setWellnessType(null); setSelectedSlot(null);
    } else {
      alert("❌ " + result.message);
    }
  };

  const handleAcceptReschedule = async () => {
    if (!selectedBooking) return;
    setRespondLoading(true);
    const result = await respondSauna(selectedBooking.id, "accept");
    setRespondLoading(false);
    alert(result.message);
    if (result.success) { setSelectedBooking(null); setRejectReason(""); }
  };

  const handleRejectReschedule = async () => {
    if (!selectedBooking) return;
    setRespondLoading(true);
    const result = await respondSauna(selectedBooking.id, "reject", rejectReason);
    setRespondLoading(false);
    alert(result.message);
    if (result.success) { setSelectedBooking(null); setRejectReason(""); }
  };

  const handleCancelBooking = async (bookingId) => {
    return cancelSauna(bookingId);
  };

  const handleViewSessions = (e) => {
    e.stopPropagation();
    navigate("/dashboard/pt");
  };


  return (
    <div className="p-4 md:p-8 space-y-6 pb-24 animate-in fade-in duration-500">

      {/* HEADER */}
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold">Welcome Back, {firstName}!</h1>
        <p className="text-muted-foreground">Your fitness journey continues</p>
      </div>

      {/* MEMBERSHIP CARD */}
      {membershipLoading ? (
        <div className="h-40 rounded-xl bg-muted animate-pulse" />
      ) : membershipData ? (
        <Card className="p-6 bg-gradient-to-br from-primary/20 to-primary/5 border-primary/20">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Membership Status</p>
              <h2 className="text-2xl font-bold">{membershipData.packageName}</h2>
            </div>
            <div className="px-3 py-1 rounded-full bg-primary/20 border border-primary/30">
              <span className="text-xs font-semibold text-primary uppercase">{membershipData.status}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Member Since</p>
              <p className="font-semibold">{formatDate(membershipData.startDate)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Expires On</p>
              <p className="font-semibold">{formatDate(membershipData.endDate)}</p>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="p-6 border-dashed text-center">
          <p className="text-muted-foreground">No active gym membership found.</p>
        </Card>
      )}

      {/* QUICK STATS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{sessionsUsed}</p>
              <p className="text-xs text-muted-foreground">Workouts Done</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Clock className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{sessionsLeft}</p>
              <p className="text-xs text-muted-foreground">PT Left</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Flame className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">--</p>
              <p className="text-xs text-muted-foreground">Streak Days</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Star className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">--</p>
              <p className="text-xs text-muted-foreground">XP Points</p>
            </div>
          </div>
        </Card>
      </div>

      {/* BOOK APPOINTMENTS */}
      {/* <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold">Book Appointments</h3>
          <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80" onClick={() => navigate("/dashboard/appointments")}>
            View All <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Card
            className="p-4 hover:border-primary/50 transition-all cursor-pointer text-center"
            onClick={() => { if (saunaLeft > 0) setWellnessType("sauna"); else alert("No credits!"); }}
          >
            <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center mx-auto mb-3">
              <Flame className="w-6 h-6 text-destructive" />
            </div>
            <h4 className="font-semibold text-sm">Sauna</h4>
            <p className="text-xs text-muted-foreground mt-1">{saunaLeft > 0 ? "Book Now" : "0 Credits"}</p>
          </Card>
          <Card
            className="p-4 hover:border-primary/50 transition-all cursor-pointer text-center"
            onClick={() => { if (iceLeft > 0) setWellnessType("icebath"); else alert("No credits!"); }}
          >
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center mx-auto mb-3">
              <Droplets className="w-6 h-6 text-blue-500" />
            </div>
            <h4 className="font-semibold text-sm">Ice Bath</h4>
            <p className="text-xs text-muted-foreground mt-1">{iceLeft > 0 ? "Book Now" : "0 Credits"}</p>
          </Card>
          <Card className="p-4 hover:border-primary/50 transition-all cursor-pointer text-center opacity-70">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center mx-auto mb-3">
              <Wind className="w-6 h-6 text-cyan-500" />
            </div>
            <h4 className="font-semibold text-sm">Steam</h4>
            <p className="text-xs text-muted-foreground mt-1">Coming Soon</p>
          </Card>
        </div>
      </div> */}

      {/* PERSONAL TRAINING */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold">Personal Training</h3>
        <Card className="p-6 hover:border-primary/50 transition-all cursor-pointer" onClick={() => setHistoryOpen(true)}>
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Dumbbell className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h4 className="font-bold text-lg">PT Sessions</h4>
                <p className="text-sm text-muted-foreground">1-on-1 with Expert Trainers</p>
              </div>
            </div>
            {ptPlan ? (
              <div className="px-2 py-1 rounded-lg bg-primary/20 text-primary text-xs font-semibold">
                {ptPlan.remainingSlots} Left
              </div>
            ) : (
              <div className="px-2 py-1 rounded-lg bg-muted text-muted-foreground text-xs font-semibold">Inactive</div>
            )}
          </div>
          <p className="text-sm text-muted-foreground mb-4">Professional trainers to help you achieve your fitness goals</p>
          <Button className="w-full" onClick={handleViewSessions}>View Sessions</Button>
        </Card>
      </div>

      {/* UPCOMING SCHEDULE (Unified & Styled) */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold">Upcoming Schedule</h3>

        {sessionsLoading ? (
          <div className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading schedule...</div>
        ) : unifiedSchedule.length === 0 ? (
          <Card className="p-6 border-dashed text-center text-muted-foreground"><p>No upcoming sessions.</p></Card>
        ) : (
          <div className="space-y-3">
            {unifiedSchedule.map((item) => (
              <Card key={item.id} className="p-4">
                <div className="flex items-center gap-4">
                  {/* 1. Icon Box */}
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${item.bgClass}`}>
                    {item.icon}
                  </div>

                  {/* 2. Content */}
                  <div className="flex-1">
                    <h4 className="font-semibold text-sm">{item.title}</h4>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(item.date)} at {item.timeLabel}
                    </p>
                    {item.status === 'reschedule_pending' && (
                      <p className="text-[10px] text-orange-600 font-bold mt-0.5">Action Required</p>
                    )}
                  </div>

                  {/* 3. Action Button */}
                  <Button
                    size="sm"
                    variant={item.type === 'pt' ? "default" : "outline"}
                    onClick={(e) => { e.stopPropagation(); item.action(); }}
                  >
                    {item.actionLabel}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* --- HIDDEN MODALS --- */}
      {/* 1. History SlideOver */}
      <SlideOver isOpen={historyOpen} onClose={() => setHistoryOpen(false)} title="Session History">
        {sessionHistory?.length > 0 ? (
          <div className="space-y-3">
            {sessionHistory.map((session) => (
              <div key={session.id} className="flex items-center justify-between rounded-lg border p-3 bg-card">
                <div><p className="font-semibold text-sm">{session.title}</p><p className="text-xs text-muted-foreground">{formatDate(session.date)}</p></div>
                <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">Completed</Badge>
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-center text-muted-foreground">No history yet.</p>}
      </SlideOver>

      {/* 2. Booking SlideOver */}
      <SlideOver
        isOpen={!!wellnessType}
        onClose={() => { setWellnessType(null); setSelectedSlot(null); }}
        title={`Book ${wellnessType === 'sauna' ? 'Sauna' : 'Ice Bath'}`}
      >
        <div className="space-y-6">
          <div><label className="block text-sm font-medium mb-2">Select Date</label><input type="date" value={selectedDate} min={new Date().toISOString().split("T")[0]} onChange={(e) => setSelectedDate(e.target.value)} className="w-full p-2 rounded-md border bg-background dark:[color-scheme:dark]" /></div>
          <div><label className="block text-sm font-medium mb-2">Select Time</label><input type="time" value={selectedSlot || ""} onChange={(e) => setSelectedSlot(e.target.value)} step={900} className="w-full p-2 rounded-md border bg-background dark:[color-scheme:dark]" /></div>
          <div className="pt-4"><Button className="w-full" disabled={bookingLoading} onClick={handleBooking}>{bookingLoading ? "Confirming..." : "Confirm Booking"}</Button></div>
        </div>
      </SlideOver>

      {/* 3. Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md p-6 rounded-2xl shadow-2xl border border-slate-200 dark:border-zinc-800 space-y-5 animate-in zoom-in-95 duration-200 relative">
            <div className="flex justify-between items-start">
              <div><h3 className="text-xl font-bold text-slate-900 dark:text-white">Booking Details</h3><p className="text-xs text-slate-500 uppercase mt-1">ID: {selectedBooking.id}</p></div>
              <button onClick={() => { setSelectedBooking(null); setRejectReason(""); }} className="p-1 rounded-full text-slate-400 hover:bg-slate-100"><XCircle size={24} /></button>
            </div>
            {/* Modal Info */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-3 dark:border-zinc-800"><span className="text-xs font-bold text-slate-400 uppercase">STATUS</span><span className={`px-3 py-1 rounded text-xs font-bold uppercase border ${getStatusColor(selectedBooking.status)}`}>{selectedBooking.status}</span></div>
              <div><p className="text-[10px] font-bold text-slate-400 uppercase mb-1">SERVICE</p><p className="text-base font-semibold">{selectedBooking.title || selectedBooking.service?.productName}</p></div>
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-[10px] font-bold text-slate-400 uppercase mb-1">DATE</p><p className="text-sm font-medium">{formatDate(selectedBooking.date || selectedBooking.dateOfBooking)}</p></div>
                <div><p className="text-[10px] font-bold text-slate-400 uppercase mb-1">TIME</p><p className="text-sm font-medium">{selectedBooking.timeLabel || selectedBooking.timeOfBooking}</p></div>
              </div>
              {selectedBooking.status === "reschedule_pending" && selectedBooking.proposedSlot && (
                <div className="bg-orange-50 dark:bg-orange-950/30 p-4 rounded-xl border border-orange-200 mt-2"><p className="text-xs font-bold text-orange-600 uppercase mb-2">⚠️ Reschedule Proposed</p><p className="text-sm text-orange-800">New: {formatDate(selectedBooking.proposedSlot.start)} at {new Date(selectedBooking.proposedSlot.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p></div>
              )}
            </div>
            {/* Modal Actions */}
            <div className="pt-2">
              {selectedBooking.status === "reschedule_pending" ? (
                <div className="space-y-3">
                  <textarea placeholder="Reason for rejection..." className="w-full border rounded-lg p-3 text-sm resize-none" rows={2} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} />
                  <div className="flex gap-3"><Button className="flex-1 bg-green-600 hover:bg-green-700 text-white" onClick={handleAcceptReschedule}>Accept</Button><Button variant="outline" className="flex-1 border-red-200 text-red-600" onClick={handleRejectReschedule}>Reject</Button></div>
                </div>
              ) : (
                canCancelBooking(selectedBooking.status) && (
                  <Button variant="destructive" className="w-full" onClick={() => { if (confirm("Cancel?")) handleCancelBooking(selectedBooking.id).then(() => setSelectedBooking(null)); }}>Cancel Booking</Button>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}