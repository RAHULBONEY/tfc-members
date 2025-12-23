import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot, collectionGroup } from "firebase/firestore";
import { db } from "../context/firebase";
import { useAuth } from "../context/AuthContext";
import api from "../api/client";

export function useSessions() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) {
      setSessions([]);
      setLoading(false);
      return;
    }

    setLoading(true);


    const apptQuery = query(
      collection(db, "appointments"),
      where("memberId", "==", user.uid)
    );

    let unsubAppt;

    const subscribe = () => {
      unsubAppt = onSnapshot(
        apptQuery,
        async (apptSnap) => {
          const apptList = apptSnap.docs.map((doc) => {
            const data = doc.data();
            const startStr =
              data.currentSlot?.start || data.requestedSlot?.start || data.start;
            const dateObj = startStr ? new Date(startStr) : new Date();

            let category = "wellness";
            const name = data.service?.productName?.toLowerCase() || "";
            if (name.includes("ice")) category = "icebath";
            if (name.includes("sauna")) category = "sauna";

            return {
              id: doc.id,
              type: "appointment",
              category,
              title: data.service?.productName || "Appointment",
              status: data.status,
              date: dateObj,
              timeLabel: dateObj.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
              rawStart: dateObj,
              metadata: { memberNotes: data.memberNotes },
            };
          });

          // Backend: PT subSessions for this member
          try {
            const res = await api.get(
              `/pt/member/${user.uid}/subsessions`
            );

            const subSessions = Array.isArray(res.data?.data)
              ? res.data.data
              : [];

            const logList = subSessions.map((s) => {
              const dateObj = s.sessionDate?._seconds
                ? new Date(s.sessionDate._seconds * 1000)
                : s.sessionDate?.toDate
                  ? s.sessionDate.toDate()
                  : new Date();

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
                category: "training",
                title: "Personal Training",
                trainer: s.trainerName || "Assigned Trainer",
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
                metadata: {
                  notes: s.trainerNotes || "",
                  rating: s.memberReview?.stars || 0,
                },
              };
            });

            const allSessions = [...apptList, ...logList].sort(
              (a, b) => b.rawStart - a.rawStart
            );

            setSessions(allSessions);
            setLoading(false);
          } catch (err) {
            console.error("Failed to fetch PT subsessions:", err);
            setSessions(apptList);
            setLoading(false);
          }
        },
        (err) => {
          console.error("appointments onSnapshot error:", err);
          setSessions([]);
          setLoading(false);
        }
      );
    };

    subscribe();

    return () => {
      if (unsubAppt) unsubAppt();
    };
  }, [user?.uid]);

  return { sessions, loading };
}
