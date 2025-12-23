const { db } = require("../config/firebase");

exports.getSaunaPlanForUser = async (memberId) => {
  try {
    const snapshot = await db.collection("sauna")
      .where("memberId", "==", memberId)
      .where("status", "==", "active")
      .get();

    if (snapshot.empty) return null;

    const doc = snapshot.docs[0];
    const data = doc.data();
    const toDate = (ts) => (ts && ts.toDate ? ts.toDate().toISOString() : null);

    return {
      id: doc.id,
      ...data,
      startDate: toDate(data.startDate),
      endDate: toDate(data.endDate),
      createdAt: toDate(data.createdAt),
      remainingSlots: (data.totalSlots || 0) - (data.usedSlots || 0)
    };
  } catch (error) {
    console.error("Error in Sauna Service:", error);
    throw error;
  }
};
exports.createBookingRequest = async (userId, userBranch, bookingData) => {
  try {
    const { date, time } = bookingData;

    // We use a transaction to ensure credits are deducted atomically
    return await db.runTransaction(async (t) => {
      // 1. Get Plan
      const planSnapshot = await t.get(
        db.collection("sauna")
          .where("memberId", "==", userId)
          .where("status", "==", "active")
      );

      if (planSnapshot.empty) {
        throw new Error("No active sauna plan found.");
      }

      const planDoc = planSnapshot.docs[0];
      const planRef = planDoc.ref;
      const planData = planDoc.data();

      // 2. Check Credits
      const currentUsed = planData.usedSlots || 0;
      const total = planData.totalSlots || 0;
      
      if (currentUsed >= total) {
        throw new Error("Insufficient credits. Please renew your package.");
      }

      // 3. Check for Existing Booking on this Date
      const requestQuery = await t.get(
        db.collection("sauna_requests")
          .where("memberId", "==", userId)
          .where("dateOfBooking", "==", date)
      );

      if (!requestQuery.empty) {
        throw new Error("You already have a booking request for this date.");
      }

      // 4. Create Request Object
      const newRequestRef = db.collection("sauna_requests").doc();
      const newRequest = {
        branchId: userBranch,
        saunaId: planDoc.id,
        memberId: userId,
        status: "pending", // Pending admin approval
        productId: planData.productId || "unknown",
        dateOfBooking: date,
        timeOfBooking: time,
        rejectReason: "",
        createdAt: new Date(),
        type: "sauna"
      };

      // 5. Commit: Save Request AND Increment Used Slots
      t.set(newRequestRef, newRequest);
      t.update(planRef, { usedSlots: currentUsed + 1 });

      return { requestId: newRequestRef.id, ...newRequest };
    });

  } catch (error) {
    throw error;
  }
};
exports.getUserRequests = async (userId) => {
    try {
        const snapshot = await db.collection("sauna_requests")
            .where("memberId", "==", userId)
            .orderBy("createdAt", "desc") // Show newest first
            .get();
        
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate()
        }));
    } catch (error) {
        console.error("Error fetching requests:", error);
        return [];
    }
};
exports.cancelBookingRequest = async (requestId, userId) => {
    try {
        const requestRef = db.collection("sauna_requests").doc(requestId);
        const requestDoc = await requestRef.get();
        if (!requestDoc.exists) {
            throw new Error("Booking request not found");
        }
        const requestData = requestDoc.data();  
        if (requestData.memberId !== userId) {

            throw new Error("Unauthorized to cancel this booking");
        } 
        if (requestData.status !== "pending") {
            throw new Error("Only pending bookings can be cancelled");
        }
        await requestRef.update({ status: "cancelled" });
        const planRef = db.collection("sauna").doc(requestData.saunaId);
        const planDoc = await planRef.get();  
        if (planDoc.exists) {
            const planData = planDoc.data();
            const currentUsed = planData.usedSlots || 0;
            await planRef.update({ usedSlots: Math.max(0, currentUsed - 1) });
        } 
        return;
    } catch (error) {
        throw error;
    } 
};