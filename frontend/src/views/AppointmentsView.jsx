import React, { useState } from "react";
import { useSauna } from "../hooks/useSauna";
import { useIceBath } from "../hooks/useIceBath";

// ShadCN Components
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Icons
import {
    Flame, Droplets, Wind, Calendar, CheckCircle, XCircle, Clock, Loader2
} from "lucide-react";


const amenityConfig = {
    sauna: { name: "Sauna", icon: Flame, color: "text-destructive", bgColor: "bg-destructive/10" },
    icebath: { name: "Ice Bath", icon: Droplets, color: "text-blue-500", bgColor: "bg-blue-500/10" },
    steam: { name: "Steam Room", icon: Wind, color: "text-cyan-500", bgColor: "bg-cyan-500/10" },
};

export default function AppointmentsView() {

    const {
        bookings: saunaBookings, loading: saunaLoading,
        bookSlot: bookSauna, cancelBooking: cancelSauna, respondToReschedule: respondSauna
    } = useSauna();

    const {
        bookings: iceBookings, loading: iceLoading,
        bookSlot: bookIceBath, cancelBooking: cancelIceBath
    } = useIceBath();


    const allAppointments = [...(saunaBookings || []), ...(iceBookings || [])]
        .filter(b => b.status !== 'cancelled')
        .sort((a, b) => new Date(b.dateOfBooking + ' ' + b.timeOfBooking) - new Date(a.dateOfBooking + ' ' + a.timeOfBooking));

    const isLoading = saunaLoading || iceLoading;


    const [isBookingOpen, setIsBookingOpen] = useState(false);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [respondLoading, setRespondLoading] = useState(false);

    // Form
    const [selectedAmenity, setSelectedAmenity] = useState("");
    const [selectedDate, setSelectedDate] = useState("");
    const [selectedTime, setSelectedTime] = useState("");


    const handleBooking = async () => {
        if (!selectedAmenity || !selectedDate || !selectedTime) return;
        setBookingLoading(true);

        let result;
        if (selectedAmenity === "sauna") result = await bookSauna(selectedDate, selectedTime);
        else if (selectedAmenity === "icebath") result = await bookIceBath(selectedDate, selectedTime);

        setBookingLoading(false);
        if (result?.success) {
            alert("✅ Appointment Booked!");
            setIsBookingOpen(false);
            setSelectedAmenity(""); setSelectedDate(""); setSelectedTime("");
        } else {
            alert("❌ " + (result?.message || "Booking failed"));
        }
    };

    const handleCancel = async (id, amenity) => {
        if (!confirm("Are you sure you want to cancel?")) return;
        if (amenity === 'sauna') await cancelSauna(id);
        else await cancelIceBath(id);
    };

    const handleAcceptReschedule = async (id) => {
        setRespondLoading(true);
        await respondSauna(id, "accept");
        setRespondLoading(false);
    };

    const handleRejectReschedule = async (id) => {
        setRespondLoading(true);
        await respondSauna(id, "reject");
        setRespondLoading(false);
    };


    const getAmenityKey = (appt) => (appt.service?.type === 'icebath' || appt.productName?.includes('ice')) ? 'icebath' : 'sauna';

    const getUIStatus = (status) => {
        if (status === 'reschedule_pending') return 'reschedule-requested';
        if (status === 'accepted') return 'approved';
        return status;
    };

    return (
        <div className="p-4 md:p-8 space-y-6 pb-24 animate-in fade-in duration-500">

            {/* Header - Fixed spacing with gap-4 */}
            <div className="flex items-center justify-between gap-2">
                <div className="space-y-1">
                    <h1 className="text-3xl md:text-4xl font-bold">Appointments</h1>
                    <p className="text-muted-foreground text-sm md:text-base">Book and manage your sessions</p>
                </div>

                <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
                    <DialogTrigger asChild>
                        <Button size="sm" className="h-10 px-4 shrink-0">
                            <Calendar className="w-4 h-4 mr-2" />
                            Book Now
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>Book Appointment</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>Select Amenity</Label>
                                <Select value={selectedAmenity} onValueChange={setSelectedAmenity}>
                                    <SelectTrigger><SelectValue placeholder="Choose amenity" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="sauna">Sauna</SelectItem>
                                        <SelectItem value="icebath">Ice Bath</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Date</Label>
                                <input type="date" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" min={new Date().toISOString().split("T")[0]} value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Time</Label>
                                <input type="time" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" step={900} value={selectedTime} onChange={(e) => setSelectedTime(e.target.value)} />
                            </div>
                            <Button onClick={handleBooking} className="w-full" disabled={!selectedAmenity || !selectedDate || !selectedTime || bookingLoading}>
                                {bookingLoading ? "Booking..." : "Confirm Booking"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Appointments List */}
            <div className="space-y-4">
                {isLoading ? (
                    <div className="flex justify-center py-10 text-muted-foreground"><Loader2 className="animate-spin h-6 w-6" /></div>
                ) : allAppointments.length === 0 ? (
                    <Card className="p-12 text-center border-dashed">
                        <p className="text-muted-foreground">No appointments yet. Book your first session!</p>
                    </Card>
                ) : (
                    allAppointments.map((appointment) => {
                        const typeKey = getAmenityKey(appointment);
                        const config = amenityConfig[typeKey];
                        const status = getUIStatus(appointment.status);
                        const Icon = config.icon;

                        return (
                            <Card key={appointment.id} className="p-6 transition-all hover:border-primary/50">
                                <div className="space-y-4">

                                    {/* Header Row */}
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-12 h-12 rounded-xl ${config.bgColor} flex items-center justify-center`}>
                                                <Icon className={`w-6 h-6 ${config.color}`} />
                                            </div>
                                            <div>
                                                <h4 className="font-bold">{config.name}</h4>
                                                <p className="text-sm text-muted-foreground">
                                                    {appointment.dateOfBooking} at {appointment.timeOfBooking}
                                                </p>
                                            </div>
                                        </div>

                                        <Badge variant={status === "approved" ? "default" : status === "rejected" ? "destructive" : "outline"} className="uppercase">
                                            {status === "pending" && <Clock className="w-3 h-3 mr-1" />}
                                            {status === "approved" && <CheckCircle className="w-3 h-3 mr-1" />}
                                            {status === "rejected" && <XCircle className="w-3 h-3 mr-1" />}
                                            {status === "reschedule-requested" && <Clock className="w-3 h-3 mr-1" />}
                                            {status.replace("-", " ")}
                                        </Badge>
                                    </div>

                                    {/* Reschedule Logic */}
                                    {status === "reschedule-requested" && appointment.proposedSlot && (
                                        <div className="p-4 rounded-lg bg-secondary border border-border space-y-3">
                                            <p className="text-sm font-medium">Receptionist proposed a new time:</p>
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <Calendar className="w-4 h-4" />
                                                <span>
                                                    {new Date(appointment.proposedSlot.start).toLocaleDateString()} at {new Date(appointment.proposedSlot.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                            <div className="flex gap-3">
                                                <Button onClick={() => handleAcceptReschedule(appointment.id)} size="sm" className="flex-1" disabled={respondLoading}>
                                                    <CheckCircle className="w-4 h-4 mr-2" /> Accept
                                                </Button>
                                                <Button onClick={() => handleRejectReschedule(appointment.id)} variant="outline" size="sm" className="flex-1" disabled={respondLoading}>
                                                    <XCircle className="w-4 h-4 mr-2" /> Reject
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    {/* Cancel Button */}
                                    {(status === "approved" || status === "pending") && (
                                        <Button
                                            onClick={() => handleCancel(appointment.id, typeKey)}
                                            variant="destructive"
                                            className="w-full"
                                            size="sm"
                                        >
                                            Cancel Appointment
                                        </Button>
                                    )}
                                </div>
                            </Card>
                        );
                    })
                )}
            </div>
        </div>
    );
}