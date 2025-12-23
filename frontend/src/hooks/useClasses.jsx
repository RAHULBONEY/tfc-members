// src/hooks/useClasses.jsx
import { useEffect, useState, useMemo } from "react";
import api from "../api/client";
import { useMember } from "../context/MemberContext";

export function useClasses() {
    const { member } = useMember();
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            try {
                setLoading(true);
                setError(null);

                // GET /api/classes → returns gym_classes for member branch
                const res = await api.get("/classes");
                if (cancelled) return;

                const raw = res.data.classes || [];
                const memberId = member?.id;

                const mapped = raw.map((c) => {
                    // slots/maxParticipants
                    const totalSpots =
                        Number(c.slots ?? c.maxParticipants) || 0;
                    const members = Array.isArray(c.members) ? c.members : [];
                    const isJoined =
                        !!memberId && members.some((m) => m.userId === memberId);
                    const spotsLeft = Math.max(totalSpots - members.length, 0);

                    // time label – support old startTime TS and new date + time strings
                    let timeLabel = "Scheduled";

                    if (c.startTime && c.startTime._seconds != null) {
                        const d = new Date(c.startTime._seconds * 1000);
                        const dateStr = d.toLocaleDateString("en-IN", {
                            month: "short",
                            day: "numeric",
                        });
                        const timeStr = d.toLocaleTimeString("en-IN", {
                            hour: "numeric",
                            minute: "2-digit",
                        });
                        timeLabel = `${dateStr} at ${timeStr}`;
                    } else if (c.date && c.time) {
                        // date: "2025-12-07", time: "07:00"
                        const d = new Date(`${c.date}T${c.time}:00`);
                        if (!isNaN(d.getTime())) {
                            const dateStr = d.toLocaleDateString("en-IN", {
                                month: "short",
                                day: "numeric",
                            });
                            const timeStr = d.toLocaleTimeString("en-IN", {
                                hour: "numeric",
                                minute: "2-digit",
                            });
                            timeLabel = `${dateStr} at ${timeStr}`;
                        } else {
                            timeLabel = `${c.date} at ${c.time}`;
                        }
                    }

                    // duration – from new schema (minutes string) or default 45
                    const durationMinutes = c.duration || "45";
                    const durationLabel = `${durationMinutes} min`;

                    // difficulty from name/type
                    const n = (c.className || "").toLowerCase();
                    const t = (c.type || "").toLowerCase();
                    let difficulty = "Intermediate";

                    if (n.includes("yoga") || t.includes("yoga")) difficulty = "Beginner";
                    if (n.includes("zumba") || n.includes("spin") || t.includes("cardio"))
                        difficulty = "Intermediate";
                    if (n.includes("hiit") || n.includes("cross") || t.includes("fitcross"))
                        difficulty = "Advanced";

                    return {
                        id: c.id,
                        name: c.className || "Class",
                        instructor: c.teacherName || "Coach",
                        time: timeLabel,
                        duration: durationLabel,
                        difficulty,
                        totalSpots,
                        spotsLeft,
                        isJoined,
                    };
                });

                setClasses(mapped);
            } catch (err) {
                console.error("[useClasses] error", err);
                setError(err);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        load();
        return () => {
            cancelled = true;
        };
    }, [member?.id]);

    // local-only join/leave (same behaviour as before)
    const joinClass = (id) => {
        setClasses((prev) =>
            prev.map((c) =>
                c.id === id && c.spotsLeft > 0
                    ? {
                        ...c,
                        isJoined: true,
                        spotsLeft: Math.max(c.spotsLeft - 1, 0),
                    }
                    : c
            )
        );
    };

    const leaveClass = (id) => {
        setClasses((prev) =>
            prev.map((c) =>
                c.id === id
                    ? {
                        ...c,
                        isJoined: false,
                        spotsLeft: c.spotsLeft + 1,
                    }
                    : c
            )
        );
    };

    const myClasses = useMemo(
        () => classes.filter((c) => c.isJoined),
        [classes]
    );
    const availableClasses = useMemo(
        () => classes.filter((c) => !c.isJoined),
        [classes]
    );

    return {
        classes,
        myClasses,
        availableClasses,
        loading,
        error,
        joinClass,
        leaveClass,
    };
}

export default useClasses;
