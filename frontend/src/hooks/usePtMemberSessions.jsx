import { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export function usePtMemberSessions() {
  const { user } = useAuth();

  const memberUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("memberUser") || "null");
    } catch {
      return null;
    }
  })();

  const memberId = user?.id || memberUser?.id || user?.uid || null;

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // console.log("usePtMemberSessions -> memberId:", memberId);

    if (!memberId) {
      setSessions([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    api
      .get(`/pt/member/${memberId}/subsessions`)
      .then((res) => {
        if (cancelled) return;
        console.log("res", res.data);
        const raw = res.data?.data || res.data || [];
        // console.log("raw subsessions:", raw);

        const mapped = raw.map((s) => {
          let dateObj;
          const ts = s.date;

          if (ts?.toDate) {
            dateObj = ts.toDate();
          } else if (ts?._seconds) {
            dateObj = new Date(ts._seconds * 1000);
          } else if (typeof ts === "string" || ts instanceof Date) {
            dateObj = new Date(ts);
          } else {
            dateObj = new Date();
          }

          const memberStatus = s.memberStatus || "accept";
          const trainerStatus = s.trainerStatus || "accept";

          const uiStatus =
            memberStatus === "completed"
              ? "completed"
              : memberStatus === "rejected"
              ? "rejected"
              : trainerStatus === "completed"
              ? "needs action"
              : "pending";

          return {
            id: s.id,
            type: "PT_Log",
            trainer: s.trainerName || "Trainer",
            trainerId: s.trainerId,
            memberStatus,
            trainerStatus,
            status: uiStatus,
            date: dateObj,
            timeLabel: dateObj.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            rawStart: dateObj,
            parentPtId: s.ptPlanId || null,
            trainerNotes: s.notes || "",
            memberReview: s.memberReview || null,
          };
        });

        console.log("raw PT sessions:", raw);
        const sorted = mapped.sort(
          (a, b) => b.rawStart.getTime() - a.rawStart.getTime()
        );
        setSessions(sorted);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("usePtMemberSessions error:", err);
        setError(err);
        setSessions([]);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [memberId]);

  return { sessions, loading, error, memberId };
}
