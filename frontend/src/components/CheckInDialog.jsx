import React, { useState } from "react";
import api from "../api/client";
import { usePersonalTraining } from "../hooks/usePersonalTraining"; // To get the PT ID


import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dumbbell, Loader2, CheckCircle } from "lucide-react";

export function CheckInDialog() {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [activity, setActivity] = useState("General Workout");
    const [notes, setNotes] = useState("");

    // Get active PT plan details
    const { plan } = usePersonalTraining();

    const handleCheckIn = async () => {
        if (!plan?.id) return;

        setLoading(true);
        try {

            const response = await api.post("/schedule/log", {
                ptId: plan.id,
                activityType: activity,
                notes: notes || "Logged via Member App"
            });

            if (response.data.success) {
                alert("✅ " + response.data.message);
                setOpen(false);
                setNotes("");

            }
        } catch (err) {
            console.error("Check-in failed", err);
            alert("❌ " + (err.response?.data?.message || "Failed to log session"));
        } finally {
            setLoading(false);
        }
    };

    // Don't show button if no active plan or no credits
    if (!plan || plan.remainingSlots <= 0) return null;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold shadow-sm">
                    <Dumbbell className="mr-2 h-4 w-4" /> Log Session
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-md bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800">
                <DialogHeader>
                    <DialogTitle>Log Training Session</DialogTitle>
                    <DialogDescription>
                        This will deduct <strong>1 Credit</strong> from your "{plan.name || "Personal Training"}" package.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">

                    {/* Activity Selector */}
                    <div className="grid gap-2">
                        <Label htmlFor="activity">Activity Type</Label>
                        <Select value={activity} onValueChange={setActivity}>
                            <SelectTrigger id="activity">
                                <SelectValue placeholder="Select activity" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="General Workout">General Workout</SelectItem>
                                <SelectItem value="Leg Day">Leg Day</SelectItem>
                                <SelectItem value="Push Day">Push Day (Chest/Tri)</SelectItem>
                                <SelectItem value="Pull Day">Pull Day (Back/Bi)</SelectItem>
                                <SelectItem value="Cardio & Core">Cardio & Core</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Optional Notes */}
                    <div className="grid gap-2">
                        <Label htmlFor="notes">Notes (Optional)</Label>
                        <Textarea
                            id="notes"
                            placeholder="e.g. Focused on squats, 60kg max"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </div>

                    {/* Credit Summary */}
                    <div className="flex items-center justify-between p-3 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
                        <span className="text-sm text-muted-foreground">Credits Remaining:</span>
                        <div className="flex items-center gap-2">
                            <span className="text-lg font-bold text-slate-900 dark:text-white">{plan.remainingSlots}</span>
                            <ArrowRight className="h-4 w-4 text-muted-foreground" />
                            <span className="text-lg font-bold text-orange-600">{plan.remainingSlots - 1}</span>
                        </div>
                    </div>
                </div>

                <DialogFooter className="sm:justify-end gap-2">
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleCheckIn}
                        disabled={loading}
                        className="bg-orange-600 hover:bg-orange-700 text-white"
                    >
                        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                        Confirm & Deduct
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

// Simple icon helper for the summary
function ArrowRight({ className }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
    )
}