import { useEffect, useState, useCallback } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import {
  combineDateAndTime,
  formatTimeFromISO,
  formatDateFromISO,
} from "../utils/dataTime";

const SAUNA_PRODUCT_ID = "RbZ46UaejezZ0dAsm0xc";
const SAUNA_RESOURCE_ID = "SAUNA_1";

export function useSauna() {
  const { user } = useAuth();
  const [plan, setPlan] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);


  const getMemberId = () => (user ? (user.id || user.uid || null) : null);
  const getBranch = () => (user ? (user.branch || null) : null);

  const fetchPlan = useCallback(async () => {
    const memberId = getMemberId();
    const branch = getBranch();
    if (!memberId) return;

    try {
      const response = await api.get("/appointments/plan/sauna", { params: { memberId, branch } });
      setPlan(response.data?.data || null);
      console.log("Fetched sauna plan:", response.data?.data || "None");
    } catch (err) {
      console.error("Error fetching sauna plan:", err);
    }
  }, [user]);


  const fetchBookings = useCallback(async () => {
    const memberId = getMemberId();
    const branch = getBranch();
    if (!memberId) return;

    try {
      const response = await api.get("/appointments", { params: { memberId, branch } });
      const allAppointments = response.data.data || [];
      console.log(`Fetched ${allAppointments.length} total appointments for member ${memberId}`);
      console.log("All Appointments:", allAppointments);

      const saunaApps = allAppointments.filter(
        (app) =>
          app.service?.productId === SAUNA_PRODUCT_ID ||
          app.productId === SAUNA_PRODUCT_ID ||
          app.type === "sauna"
      );


      const formatted = saunaApps.map((app) => {

        const start = app.currentSlot?.start || app.requestedSlot?.start || app.start || app.startTime;
        const end = app.currentSlot?.end || app.requestedSlot?.end || app.end || app.endTime;


        const serviceObj = app.service || {
          productName: app.productName || "Sauna",
          productId: app.productId || SAUNA_PRODUCT_ID,
          type: app.type || "sauna",
        };


        const slotObj = {
          start: start,
          end: end
        };

        return {
          id: app.id,
          status: app.status || "pending",


          dateOfBooking: formatDateFromISO(start),
          timeOfBooking: formatTimeFromISO(start),


          service: serviceObj,
          currentSlot: app.currentSlot || slotObj,
          requestedSlot: app.requestedSlot || slotObj,
          proposedSlot: app.proposedSlot || null,


          branchId: app.branchId || app.branch,
          memberNotes: app.memberNotes,
          receptionistAction: app.receptionistAction,
          memberResponse: app.memberResponse,
          createdAt: app.createdAt,
        };
      });

      setBookings(formatted);
      console.log(`Processed ${formatted.length} sauna bookings for member ${memberId}`);
    } catch (err) {
      console.error("Error fetching bookings:", err);
    }
  }, [user]);


  useEffect(() => {
    setLoading(true);
    Promise.all([fetchPlan(), fetchBookings()]).finally(() => setLoading(false));
  }, [fetchPlan, fetchBookings]);


  const bookSlot = async (dateStr, timeSlot) => {
    const memberId = getMemberId();
    if (!memberId) return { success: false, message: "Not logged in" };

    try {
      const isoStartTime = combineDateAndTime(dateStr, timeSlot);
      const payload = {
        productId: SAUNA_PRODUCT_ID,
        resourceId: SAUNA_RESOURCE_ID,
        startTime: isoStartTime,
        notes: "Booked via Member Dashboard",
      };
      console.log("Booking sauna slot with payload:", payload);
      await api.post("/appointments", payload);
      fetchBookings();
      fetchPlan();
      return { success: true, message: "Booking requested!" };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || "Booking failed" };
    }
  };

  const cancelBooking = async (bookingId) => {
    try {
      await api.patch(`/appointments/${bookingId}/status`, { action: "cancel_by_member" });
      fetchBookings();
      fetchPlan();
      return { success: true, message: "Booking cancelled" };
    } catch (err) {
      return { success: false, message: "Cancellation failed" };
    }
  };

  const respondToReschedule = async (bookingId, action, reason) => {
    try {
      await api.patch(`/appointments/${bookingId}/respond-reschedule`, { action, reason });
      fetchBookings();
      fetchPlan();
      return { success: true, message: "Response saved" };
    } catch (err) {
      return { success: false, message: "Failed to respond" };
    }
  };

  return { plan, bookings, loading, bookSlot, cancelBooking, respondToReschedule, refresh: fetchBookings };
}
