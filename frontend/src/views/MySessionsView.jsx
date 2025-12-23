import React, { useState, useEffect } from "react";
import api from "../api/client";
import { useTheme } from "../context/ThemeContext";
import { useSauna } from "../hooks/useSauna";
import { useIceBath } from "../hooks/useIceBath";

// ✅ UI Components
import DateStrip from "../components/ui/DateStrips"; // Corrected Component
import SlideOver from "../components/ui/SlideOver";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

// Modal Imports
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";

import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Icons
import {
  CalendarX, Dumbbell, Flame, Droplets, Clock, CheckCircle, Calendar, ChevronRight
} from "lucide-react";

export default function MySessionsView() {
  const { theme } = useTheme();

  // --- STATE ---
  // Initialize with today's date in YYYY-MM-DD format to match DateStrip
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    return d.toISOString().split('T')[0]; // "2025-12-08"
  });

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);

  // Details Modal State
  const [selectedSession, setSelectedSession] = useState(null);

  // Booking Modal State
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [bookService, setBookService] = useState("");
  const [bookDate, setBookDate] = useState("");
  const [bookTime, setBookTime] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  const { bookSlot: bookSauna } = useSauna();
  const { bookSlot: bookIceBath } = useIceBath();


  useEffect(() => {
    const fetchSchedule = async () => {
      setLoading(true);
      try {

        const res = await api.get(`/schedule?date=${selectedDate}`);
        if (res.data.success) {
          setSessions(res.data.data);
        }
      } catch (err) {
        console.error("Error fetching schedule:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSchedule();
  }, [selectedDate, isBookingOpen]);


  const handleBookSession = async () => {
    if (!bookService || !bookDate || !bookTime) {
      alert("Please fill in all fields.");
      return;
    }

    setBookingLoading(true);
    let result;

    if (bookService === "sauna") {
      result = await bookSauna(bookDate, bookTime);
    } else if (bookService === "icebath") {
      result = await bookIceBath(bookDate, bookTime);
    }

    setBookingLoading(false);

    if (result && result.success) {
      alert("✅ " + result.message);
      setIsBookingOpen(false);
      setBookService("");
      setBookDate("");
      setBookTime("");
    } else {
      alert("❌ " + (result?.message || "Booking failed"));
    }
  };


  const getIcon = (type, category) => {
    if (type === 'PT_Log') return <CheckCircle size={20} className="text-green-500" />;
    if (type === 'PT_Plan') return <Dumbbell size={20} className="text-primary" />;
    if (category?.toLowerCase().includes('ice')) return <Droplets size={20} className="text-blue-500" />;
    if (category?.toLowerCase().includes('sauna')) return <Flame size={20} className="text-orange-500" />;
    return <Clock size={20} className="text-slate-500" />;
  };

  const getStatusVariant = (status) => {
    switch (status) {
      case 'completed': return 'default';
      case 'accepted': return 'secondary';
      case 'scheduled': return 'outline';
      default: return 'outline';
    }
  };


  const headerDateString = new Date(selectedDate).toLocaleDateString("en-GB", {
    weekday: 'long', month: "long", day: 'numeric', year: "numeric"
  });

  return (
    <div className="space-y-4 md:space-y-6 pb-20 animate-in fade-in duration-500">

      {/* --- HEADER --- */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className={`text-xl font-bold ${theme.text}`}>Daily Schedule</h2>
          <span className={`text-sm font-medium ${theme.textMuted}`}>
            {headerDateString}
          </span>
        </div>

        <Button onClick={() => setIsBookingOpen(true)} className="bg-orange-600 hover:bg-orange-700 text-white shadow-sm">
          <Calendar className="mr-2 h-4 w-4" /> Book Now
        </Button>
      </div>

      {/* --- DATE STRIP (Corrected) --- */}
      <div className="mb-6">
        <DateStrip
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />
      </div>

      {/* --- SESSION LIST --- */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-12 text-center">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className={`mt-2 ${theme.textMuted}`}>Loading schedule...</p>
          </div>
        ) : sessions.length > 0 ? (
          sessions.map((s) => (
            <Card
              key={s.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 hover:shadow-md transition-all border-muted cursor-pointer bg-card"
              onClick={() => setSelectedSession(s)}
            >
              <div className="flex gap-4 items-center">

                {/* Icon Box */}
                <div className="w-12 h-12 rounded-xl bg-secondary/50 flex items-center justify-center shrink-0">
                  {getIcon(s.type, s.category)}
                </div>

                {/* Info */}
                <div>
                  <h4 className="text-base font-bold flex items-center gap-2">
                    {s.title}
                    <Badge variant={getStatusVariant(s.status)} className="uppercase text-[10px] px-1.5 h-5">
                      {s.status}
                    </Badge>
                  </h4>
                  <div className="flex items-center gap-3 mt-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock size={12} />
                      {new Date(s.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    {s.type === 'PT_Log' && <span className="text-[10px] text-green-600 font-medium">Log Verified</span>}
                  </div>
                </div>
              </div>

              <ChevronRight className="text-muted-foreground hidden sm:block" size={18} />
            </Card>
          ))
        ) : (
          <div className={`text-center py-16 border-2 border-dashed rounded-xl border-muted bg-accent/20`}>
            <CalendarX className={`mx-auto mb-3 ${theme.textMuted}`} size={32} />
            <p className={theme.textMuted}>No sessions scheduled.</p>
          </div>
        )}
      </div>

      {/* --- DETAILS SLIDEOVER --- */}
      <SlideOver isOpen={!!selectedSession} onClose={() => setSelectedSession(null)} title="Session Details">
        {selectedSession && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 bg-accent/30 rounded-xl border border-border">
              <div className="p-3 bg-background rounded-full shadow-sm">{getIcon(selectedSession.type, selectedSession.category)}</div>
              <div>
                <h3 className="font-bold text-lg">{selectedSession.title}</h3>
                <Badge variant="outline" className="mt-1 uppercase text-[10px]">{selectedSession.status}</Badge>
              </div>
            </div>
            <div className="space-y-4">
              <DetailRow label="Date" value={new Date(selectedSession.startTime).toLocaleDateString("en-GB")} />
              <DetailRow label="Time" value={new Date(selectedSession.startTime).toLocaleTimeString()} />
              {selectedSession.metadata?.trainerName && <DetailRow label="Trainer" value={selectedSession.metadata.trainerName} />}
              {selectedSession.metadata?.notes && <div className="p-3 bg-accent/20 rounded-lg text-sm italic">"{selectedSession.metadata.notes}"</div>}
            </div>
            <div className="pt-6"><Button className="w-full" variant="outline" onClick={() => setSelectedSession(null)}>Close</Button></div>
          </div>
        )}
      </SlideOver>

      {/* --- BOOKING MODAL */}
      <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
        <DialogContent className="sm:max-w-sm bg-card border-border">
          <DialogHeader>
            <DialogTitle>Book Appointment</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Select Amenity</Label>
              <Select value={bookService} onValueChange={setBookService}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose amenity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sauna">Sauna</SelectItem>
                  <SelectItem value="icebath">Ice Bath</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>Select Date</Label>
              <Input
                type="date"
                min={new Date().toISOString().split("T")[0]}
                value={bookDate}
                onChange={(e) => setBookDate(e.target.value)}
                className="dark:[color-scheme:dark]"
              />
            </div>

            <div className="grid gap-2">
              <Label>Select Time</Label>
              <Input
                type="time"
                step={900}
                value={bookTime}
                onChange={(e) => setBookTime(e.target.value)}
                className="dark:[color-scheme:dark]"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              className="w-full bg-orange-600 hover:bg-orange-700 text-white"
              disabled={bookingLoading}
              onClick={handleBookSession}
            >
              {bookingLoading ? "Booking..." : "Confirm Booking"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}

const DetailRow = ({ label, value }) => (
  <div className="flex justify-between py-2 border-b border-border">
    <span className="text-sm text-muted-foreground">{label}</span>
    <span className="text-sm font-medium">{value || "-"}</span>
  </div>
);