const { db, admin } = require("../config/firebase");

//helper to check if a date string is within start and end timestamps
const isDateInRange = (checkDateStr, startTimestamp, endTimestamp) => {
  const checkDate = new Date(checkDateStr);
  checkDate.setHours(0, 0, 0, 0);

  
  const start = startTimestamp.toDate ? startTimestamp.toDate() : new Date(startTimestamp);
  const end = endTimestamp.toDate ? endTimestamp.toDate() : new Date(endTimestamp);
  
  start.setHours(0,0,0,0);
  end.setHours(23,59,59,999);

  return checkDate >= start && checkDate <= end;
};


exports.fetchDailySessions = async (memberId, dateString) => {
  console.log("fetchDailySessions called with:", { memberId, dateString });
  const selectedDateStart = new Date(dateString);
  selectedDateStart.setHours(0, 0, 0, 0);
  const selectedDateEnd = new Date(dateString);
  selectedDateEnd.setHours(23, 59, 59, 999);

  
  const apptSnapshot = await db.collection("appointments")
    .where("memberId", "==", memberId)
    .where("status", "in", ["pending", "accepted", "reschedule_pending", "completed"])
    .get();

  const appointments = [];
  apptSnapshot.forEach(doc => {
    const data = doc.data();
    const slotStart = data.currentSlot?.start || data.requestedSlot?.start || data.start;
    
    if (slotStart) {
        const slotDate = new Date(slotStart);
        if (slotDate >= selectedDateStart && slotDate <= selectedDateEnd) {
          appointments.push({
            id: doc.id,
            type: "appointment", 
            category: data.service?.type || "wellness", 
            title: data.service?.productName || "Appointment",
            status: data.status,
            startTime: slotStart,
            endTime: data.currentSlot?.end || data.requestedSlot?.end,
            metadata: { memberNotes: data.memberNotes }
          });
        }
    }
  });

  
  const logsSnapshot = await db.collectionGroup("sub_sessions")
    .where("memberId", "==", memberId)
    .where("createdAt", ">=", selectedDateStart.toISOString())
    .where("createdAt", "<=", selectedDateEnd.toISOString())
    .get();

  const loggedSessions = [];
  logsSnapshot.forEach(doc => {
    const data = doc.data();
    loggedSessions.push({
        id: doc.id,
        type: "PT_Log",
        category: "training",
        title: data.activityType || "Completed Workout",
        status: "completed",
        startTime: data.createdAt, 
        endTime: data.createdAt, 
        metadata: {
            trainerName: data.trainerName,
            notes: data.notes,
            verifiedAt: data.verifiedAt
        }
    });
  });

  
  const ptSnapshot = await db.collection("personaltraining") 
    .where("memberId", "==", memberId)
    .where("status", "==", "active")
    .get();

  const ptVirtualSessions = [];
  ptSnapshot.forEach(doc => {
    const data = doc.data();
    
    if (isDateInRange(dateString, data.startDate, data.endDate)) {
       console.log("PT virtual session:", {
      id: `${doc.id}_${dateString}`,
      start: data.startDate,
      end: data.endDate,
      trainer: data.trainerName,
      remaining: data.remainingSlots,
      total: data.totalSlots
    });
        ptVirtualSessions.push({
            id: `${doc.id}_${dateString}`, 
            type: "PT_Plan",
            category: "training",
            title: "Personal Training",
            status: "scheduled",
            startTime: `${dateString}T10:00:00.000Z`, 
            endTime: `${dateString}T11:00:00.000Z`,
            metadata: {
                trainerName: data.trainerName,
                remainingSlots: data.remainingSlots,
                totalSlots: data.totalSlots
            }
        });
        
    }
  });

 
  return [...appointments, ...loggedSessions, ...ptVirtualSessions].sort((a, b) => {
    return new Date(a.startTime) - new Date(b.startTime);
  });
};


exports.logPTSession = async (userId, ptId, sessionData) => {
  const ptRef = db.collection("personaltraining").doc(ptId);
  const subSessionRef = ptRef.collection("sub_sessions").doc(); 

  try {
    await db.runTransaction(async (t) => {
      const ptDoc = await t.get(ptRef);
      if (!ptDoc.exists) throw new Error("PT Plan not found");

      const ptData = ptDoc.data();
      console.log("PT Data in transaction:", ptData);

      if (ptData.memberId !== userId) throw new Error("Unauthorized: Member ID mismatch");
      if (ptData.status !== "active") throw new Error("Plan is not active");
      if (ptData.remainingSlots <= 0) throw new Error("No credits remaining");

      const newSession = {
        id: subSessionRef.id,
        parentPtId: ptId,
        memberId: userId,
        trainerId: ptData.trainerId,
        trainerName: ptData.trainerName,
        branchId: ptData.branch,
        
        status: "completed", 
        activityType: sessionData.activityType || "General Training",
        notes: sessionData.notes || "",
        
        slotValue: ptData.totalSlots > 0 ? (ptData.amountExclTax / ptData.totalSlots) : 0, 
        
        createdAt: new Date().toISOString(),
        verifiedAt: new Date().toISOString()
      };

      const newUsed = (ptData.usedSlots || 0) + 1;
      const newRemaining = Math.max(0, ptData.totalSlots - newUsed);
      const newStatus = newRemaining === 0 ? "completed" : "active";

      t.update(ptRef, {
        usedSlots: newUsed,
        remainingSlots: newRemaining,
        status: newStatus,
        lastSessionAt: new Date().toISOString() 
      });

      t.set(subSessionRef, newSession);
    });

    return { success: true, message: "Session logged successfully" };

  } catch (error) {
    console.error("Transaction Failure:", error);
    throw error;
  }
};