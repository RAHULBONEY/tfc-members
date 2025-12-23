import { useEffect, useState, useCallback } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../context/firebase";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { combineDateAndTime, formatTimeFromISO, formatDateFromISO } from "../utils/dataTime";

const ICEBATH_PRODUCT_ID = "ruCPNeMBwNI4wQ6pXp9g"; // Your Ice Bath ID
const ICEBATH_RESOURCE_ID = "ICEBATH_1";

export function useIceBath() {
    const { user } = useAuth();
    const [plan, setPlan] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);


    const getMemberId = () => (user ? (user.id || user.uid || null) : null);


    useEffect(() => {
        const memberId = getMemberId();
        if (!memberId) return;

        console.log("[useIceBath] Listening for plan...", memberId);

        const q = query(
            collection(db, "icebath"),
            where("memberId", "==", memberId),
            where("status", "==", "active")
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            if (!snapshot.empty) {
                const doc = snapshot.docs[0];
                const data = doc.data();
                const total = data.totalSlots || 0;
                const used = data.usedSlots || 0;

                console.log("[useIceBath] Plan Found:", data);

                setPlan({
                    id: doc.id,
                    ...data,
                    remainingSlots: Math.max(0, total - used)
                });
            } else {
                console.log("[useIceBath] No active plan found.");
                setPlan(null);
            }
        }, (error) => console.error("[useIceBath] Plan Error:", error));

        return () => unsubscribe();
    }, [user]);


    useEffect(() => {
        const memberId = getMemberId();
        if (!memberId) return;

        const q = query(
            collection(db, "appointments"),
            where("memberId", "==", memberId)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const allDocs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            const iceApps = allDocs.filter(
                (app) =>
                    app.service?.productId === ICEBATH_PRODUCT_ID ||
                    app.productId === ICEBATH_PRODUCT_ID ||
                    app.type === "icebath"
            );

            const formatted = iceApps.map((app) => {
                const start = app.currentSlot?.start || app.requestedSlot?.start || app.start;
                const serviceObj = app.service || {
                    productName: "Ice Bath",
                    productId: ICEBATH_PRODUCT_ID,
                    type: "icebath",
                };

                return {
                    id: app.id,
                    status: app.status,
                    dateOfBooking: formatDateFromISO(start),
                    timeOfBooking: formatTimeFromISO(start),
                    rawStart: start,
                    service: serviceObj,
                    currentSlot: app.currentSlot,
                    proposedSlot: app.proposedSlot,
                    receptionistAction: app.receptionistAction,
                    memberResponse: app.memberResponse,
                    createdAt: app.createdAt,
                };
            });

            console.log("[useIceBath] Bookings:", formatted);
            setBookings(formatted);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);


    const bookSlot = async (dateStr, timeSlot) => {
        try {
            const isoStartTime = combineDateAndTime(dateStr, timeSlot);
            const payload = {
                productId: ICEBATH_PRODUCT_ID,
                resourceId: ICEBATH_RESOURCE_ID,
                startTime: isoStartTime,
                notes: "Booked via Member Dashboard",
            };
            await api.post("/appointments", payload);
            return { success: true, message: "Ice Bath requested!" };
        } catch (err) {
            return { success: false, message: err.response?.data?.message || "Failed" };
        }
    };

    return { plan, bookings, loading, bookSlot };
}