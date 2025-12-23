// src/views/PTView.jsx
import React, { useState, useEffect } from "react";
import api from "../api/client";
import { usePersonalTraining } from "../hooks/usePersonalTraining";
import { usePtMemberSessions } from "../hooks/usePtMemberSessions";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";

import {
  Star,
  CheckCircle,
  XCircle,
  User,
  ChevronRight,
  ArrowLeft,
  Dumbbell,
  Calendar,
  Loader2,
  Clock,
  AlertCircle,
} from "lucide-react";

export default function PTView() {
  const { plan, loading: planLoading } = usePersonalTraining();
  const {
    sessions: ptSessions,
    loading: sessionsLoading,
    memberId: sessionsMemberId,
  } = usePtMemberSessions();
console.log(ptSessions)
  const effectiveMemberId = sessionsMemberId || plan?.memberId || null;

  const [selectedPackage, setSelectedPackage] = useState(null);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [actionType, setActionType] = useState(null);
  const [rating, setRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState("");
  const [submitting, setSubmitting] = useState(false);


  const [expiredPackages, setExpiredPackages] = useState([]);
  const [expiredLoading, setExpiredLoading] = useState(true);
  const [expiredError, setExpiredError] = useState(null);


  const activePackages = plan
    ? [
      {
        id: plan.id,
        trainerName: plan.trainerName || "Assigned Trainer",
        packageName: plan.packageName || "Personal Training",
        totalSessions: plan.totalSlots || 0,
        sessionsLeft: plan.remainingSlots || 0,
        completedSessions: plan.usedSlots || 0,
        bookedSessions:
          (plan.totalSlots || 0) -
          (plan.remainingSlots || 0) -
          (plan.usedSlots || 0),
        startDate: plan.startDate
          ? new Date(
            plan.startDate.toDate
              ? plan.startDate.toDate()
              : plan.startDate
          ).toLocaleDateString()
          : "N/A",
        endDate: plan.endDate
          ? new Date(
            plan.endDate.toDate ? plan.endDate.toDate() : plan.endDate
          ).toLocaleDateString()
          : "N/A",
        status: "active",
        raw: plan,
      },
    ]
    : [];


  useEffect(() => {
    if (!effectiveMemberId) {
      setExpiredPackages([]);
      setExpiredLoading(false);
      return;
    }

    let cancelled = false;
    setExpiredLoading(true);
    setExpiredError(null);

    api
      .get(`/pt/member/${effectiveMemberId}/expired-plans`)
      .then((res) => {
        if (cancelled) return;

        const payload = res.data || {};
        const expiredRaw = payload.expired || [];

        const mappedExpired = expiredRaw.map((p) => {
          // handle ISO string or Firestore timestamp
          const normalizeDate = (d) => {
            if (!d) return "N/A";
            if (d?.toDate) return d.toDate();
            if (d?._seconds) return new Date(d._seconds * 1000);
            return new Date(d);
          };

          const start = normalizeDate(p.startDate);
          const end = normalizeDate(p.endDate);

          return {
            id: p.id,
            trainerName: p.trainerName || "Assigned Trainer",
            packageName: p.packageName || "Personal Training",
            totalSessions: p.totalSlots || 0,
            sessionsLeft:
              typeof p.remainingSlots === "number" ? p.remainingSlots : 0,
            completedSessions:
              typeof p.usedSlots === "number" ? p.usedSlots : 0,
            bookedSessions:
              (p.totalSlots || 0) -
              (p.remainingSlots || 0) -
              (p.usedSlots || 0),
            startDate:
              start instanceof Date
                ? start.toLocaleDateString()
                : "N/A",
            endDate:
              end instanceof Date
                ? end.toLocaleDateString()
                : "N/A",
            status: "expired",
            raw: p,
          };
        });

        setExpiredPackages(mappedExpired);
        setExpiredLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("fetch expired PT plans error:", err);
        setExpiredError(err);
        setExpiredPackages([]);
        setExpiredLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [effectiveMemberId]);


  const packageSessions = ptSessions;

  const resetInteraction = () => {
    setActiveSessionId(null);
    setActionType(null);
    setRating(0);
    setFeedbackText("");
  };

  const handleMemberComplete = async (session) => {
    if (!effectiveMemberId) {
      alert("Member ID missing on client.");
      return;
    }
    if (rating === 0) {
      alert("Please provide a star rating.");
      return;
    }

    setSubmitting(true);
    try {
      const ptPlanId = session.parentPtId || plan?.id;

      await api.patch(
        `/pt/pt-plans/${ptPlanId}/subsessions/${session.id}/member-complete`,
        {
          memberId: effectiveMemberId,
          stars: rating,
          text: feedbackText,
        }
      );

      alert("Session verified & completed");
      resetInteraction();
    } catch (err) {
      alert(
        "Error: " + (err.response?.data?.message || err.message || "Unknown")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleMemberReject = async (session) => {
    if (!effectiveMemberId) {
      alert("Member ID missing on client.");
      return;
    }
    if (!feedbackText) {
      alert("Please provide a reason for rejection.");
      return;
    }

    setSubmitting(true);
    try {
      const ptPlanId = session.parentPtId || plan?.id;

      await api.patch(
        `/pt/pt-plans/${ptPlanId}/subsessions/${session.id}/member-reject`,
        {
          memberId: effectiveMemberId,
          reason: feedbackText,
        }
      );

      alert("Session rejected");
      resetInteraction();
    } catch (err) {
      alert(
        "Error: " + (err.response?.data?.message || err.message || "Unknown")
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (planLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // DETAIL VIEW
  if (selectedPackage) {
    return (
      <div className="p-4 md:p-8 space-y-6 pb-24 animate-in slide-in-from-right duration-300">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => setSelectedPackage(null)}
          className="gap-2 -ml-2 hover:bg-transparent hover:text-primary"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to PT Packages
        </Button>

        {/* Package Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
              <Dumbbell className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">
                {selectedPackage.packageName}
              </h1>
              <p className="text-muted-foreground">
                Trainer: {selectedPackage.trainerName}
              </p>
            </div>
          </div>
        </div>

        {/* Session Stats */}
        <Card className="p-6 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">Your Sessions</h3>
            <span className="text-3xl font-bold text-primary">
              {selectedPackage.totalSessions}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 rounded-lg bg-background/50">
              <p className="text-2xl font-bold text-primary">
                {selectedPackage.sessionsLeft}
              </p>
              <p className="text-xs text-muted-foreground">Sessions Left</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-background/50">
              <p className="text-2xl font-bold text-green-500">
                {selectedPackage.completedSessions}
              </p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-background/50">
              <p className="text-2xl font-bold text-blue-500">
                {selectedPackage.bookedSessions}
              </p>
              <p className="text-xs text-muted-foreground">Total Booked</p>
            </div>
          </div>
        </Card>

        {/* Validity */}
        <Card className="p-4 flex items-center gap-3">
          <Calendar className="w-5 h-5 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">Package Validity</p>
            <p className="text-xs text-muted-foreground">
              {selectedPackage.startDate} - {selectedPackage.endDate}
            </p>
          </div>
        </Card>

        {/* Sessions List */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold">Session History</h3>

          {sessionsLoading ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">Loading history...</p>
            </Card>
          ) : packageSessions.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No sessions booked yet</p>
            </Card>
          ) : (
            packageSessions.map((session) => {
              // statuses from hook: 'pending', 'needs action', 'completed', 'rejected'
              const isNeedsAction = session.status === "needs action";
              const isPending = session.status === "pending";
              const isCompleted = session.status === "completed";
              const isRejected = session.status === "rejected";

              let badgeVariant = "outline";
              if (isCompleted) badgeVariant = "secondary";
              else if (isRejected) badgeVariant = "destructive";
              else if (isNeedsAction) badgeVariant = "default";

              const badgeLabel =
                session.status === "needs action"
                  ? "Review"
                  : session.status.toUpperCase();

              return (
                <Card key={session.id} className="p-5">
                  <div className="space-y-4">
                    {/* Session Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <h4 className="font-semibold">
                            {session.trainer || selectedPackage.trainerName}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {session.date
                              ? new Date(session.date).toLocaleDateString()
                              : "Date TBD"}{" "}
                            {session.timeLabel && `at ${session.timeLabel}`}
                          </p>
                        </div>
                      </div>
                      <Badge variant={badgeVariant}>
                        {isPending && (
                          <Clock className="w-3 h-3 mr-1 inline-block" />
                        )}
                        {isNeedsAction && (
                          <CheckCircle className="w-3 h-3 mr-1 inline-block" />
                        )}
                        {isRejected && (
                          <XCircle className="w-3 h-3 mr-1 inline-block" />
                        )}
                        {badgeLabel}
                      </Badge>
                    </div>

                    {/* Pending info */}
                    {isPending && (
                      <div className="pl-14 text-xs text-muted-foreground italic">
                        Scheduled. Waiting for trainer to mark complete.
                      </div>
                    )}

                    {/* Needs Action buttons */}
                    {isNeedsAction && activeSessionId !== session.id && (
                      <div className="flex gap-3 pt-2">
                        <Button
                          onClick={() => {
                            setActiveSessionId(session.id);
                            setActionType("review");
                          }}
                          className="flex-1"
                          size="sm"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Approve
                        </Button>
                        <Button
                          onClick={() => {
                            setActiveSessionId(session.id);
                            setActionType("reject");
                          }}
                          variant="destructive"
                          className="flex-1"
                          size="sm"
                        >
                          <XCircle className="w-4 h-4 mr-2" />
                          Reject
                        </Button>
                      </div>
                    )}

                    {/* Interaction Panel */}
                    {activeSessionId === session.id && (
                      <div className="space-y-4 pt-4 border-t border-border">
                        {/* Review */}
                        {actionType === "review" && (
                          <>
                            <div>
                              <p className="text-sm font-medium mb-2">
                                Rate this session
                              </p>
                              <div className="flex gap-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    className="transition-all hover:scale-110"
                                  >
                                    <Star
                                      className={`w-8 h-8 ${star <= rating
                                          ? "fill-primary text-primary"
                                          : "text-muted-foreground"
                                        }`}
                                    />
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div>
                              <p className="text-sm font-medium mb-2">
                                Your feedback
                              </p>
                              <Textarea
                                placeholder="Share your experience with this session..."
                                value={feedbackText}
                                onChange={(e) =>
                                  setFeedbackText(e.target.value)
                                }
                                rows={3}
                              />
                            </div>
                            <div className="flex gap-3">
                              <Button
                                onClick={() => handleMemberComplete(session)}
                                className="flex-1"
                                disabled={rating === 0 || submitting}
                              >
                                {submitting
                                  ? "Submitting..."
                                  : "Submit Review"}
                              </Button>
                              <Button
                                onClick={resetInteraction}
                                variant="outline"
                                className="flex-1"
                                disabled={submitting}
                              >
                                Cancel
                              </Button>
                            </div>
                          </>
                        )}

                        {/* Reject */}
                        {actionType === "reject" && (
                          <>
                            <div>
                              <p className="text-sm font-medium mb-2 text-destructive">
                                Reason for rejection
                              </p>
                              <Textarea
                                placeholder="e.g. Trainer did not show up..."
                                value={feedbackText}
                                onChange={(e) =>
                                  setFeedbackText(e.target.value)
                                }
                                rows={3}
                              />
                            </div>
                            <div className="flex gap-3">
                              <Button
                                onClick={() => handleMemberReject(session)}
                                variant="destructive"
                                className="flex-1"
                                disabled={!feedbackText || submitting}
                              >
                                {submitting ? "Rejecting..." : "Confirm Reject"}
                              </Button>
                              <Button
                                onClick={resetInteraction}
                                variant="outline"
                                className="flex-1"
                                disabled={submitting}
                              >
                                Cancel
                              </Button>
                            </div>
                          </>
                        )}
                      </div>
                    )}

                    {/* Completed info */}
                    {isCompleted && (
                      <div className="pt-2 border-t border-border flex items-center gap-2 text-green-500 text-xs font-medium">
                        <CheckCircle className="w-4 h-4" />
                        <span>
                          Completed on{" "}
                          {session.date
                            ? new Date(session.date).toLocaleDateString()
                            : new Date().toLocaleDateString()}
                        </span>
                      </div>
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

  // MAIN VIEW
  return (
    <div className="p-4 md:p-8 space-y-6 pb-24">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold">Personal Training</h1>
        <p className="text-muted-foreground">
          Manage your PT packages and sessions
        </p>
      </div>

      {/* Active PT Packages */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500"></span>
          Active PT
        </h3>

        {activePackages.length === 0 ? (
          <Card className="p-8 text-center">
            <Dumbbell className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
            <p className="text-muted-foreground">No active PT packages</p>
            <Button className="mt-4">Browse Packages</Button>
          </Card>
        ) : (
          activePackages.map((pkg) => (
            <Card
              key={pkg.id}
              className="p-5 cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => setSelectedPackage(pkg)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                    <Dumbbell className="w-7 h-7 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-bold">{pkg.packageName}</h4>
                    <p className="text-sm text-muted-foreground">
                      Trainer: {pkg.trainerName}
                    </p>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-xs text-primary font-medium">
                        {pkg.sessionsLeft} sessions left
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Expires: {pkg.endDate}
                      </span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
              {/* Progress Bar */}
              <div className="mt-4">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Progress</span>
                  <span>
                    {pkg.completedSessions}/{pkg.totalSessions} completed
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{
                      width:
                        pkg.totalSessions > 0
                          ? `${(pkg.completedSessions / pkg.totalSessions) * 100
                          }%`
                          : "0%",
                    }}
                  />
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Expired PT Packages (from API) */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-muted-foreground"></span>
          Expired PT
        </h3>

        {expiredLoading ? (
          <Card className="p-6 text-center">
            <p className="text-sm text-muted-foreground">
              Loading expired packages...
            </p>
          </Card>
        ) : expiredError ? (
          <Card className="p-6 text-center">
            <p className="text-sm text-destructive flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Failed to load expired packages
            </p>
          </Card>
        ) : expiredPackages.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="text-sm text-muted-foreground">No expired packages</p>
          </Card>
        ) : (
          expiredPackages.map((pkg) => (
            <Card
              key={pkg.id}
              className="p-5 opacity-70 cursor-pointer hover:opacity-100 transition-opacity"
              onClick={() => setSelectedPackage(pkg)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
                    <Dumbbell className="w-7 h-7 text-muted-foreground" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold">{pkg.packageName}</h4>
                      <Badge variant="secondary" className="text-xs">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        Expired
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Trainer: {pkg.trainerName}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Ended: {pkg.endDate}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
              <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Sessions Completed
                  </span>
                  <span className="font-medium">
                    {pkg.completedSessions}/{pkg.totalSessions}
                  </span>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
