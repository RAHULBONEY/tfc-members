const { db,admin } = require("../config/firebase");
const { checkOverlap, calculateEndTime, getISODate } = require("../utils/time.utils");

const COLLECTION = "appointments";
const PRODUCTS_COLLECTION = "gymproducts";
const checkResourceAvailability = async (resourceId, start, end, excludeAppointmentId = null) => {
  try {
    const snapshot = await db.collection(COLLECTION)
      .where("service.resourceId", "==", resourceId)
      .where("status", "in", ["pending", "accepted", "reschedule_pending"])
      .get();

    const proposedSlot = { start, end };

    for (const doc of snapshot.docs) {
      if (doc.id === excludeAppointmentId) continue;
      
      const data = doc.data();
      const activeSlot = data.proposedSlot || data.currentSlot;
      if (activeSlot && activeSlot.start && activeSlot.end) {
        if (checkOverlap(proposedSlot, activeSlot)) {
          return false; // Conflict found
        }
      }
    }
    return true;
  } catch (error) {
    console.error("Error checking availability:", error);
    throw new Error("Failed to check resource availability");
  }
};
// Helper to increment/decrement sauna credits
async function adjustSaunaUsage(memberId, delta) {
  const snap = await db
    .collection("sauna")
    .where("memberId", "==", memberId)
    .where("status", "==", "active")
    .get();

  if (snap.empty) {
    console.log("[Sauna] No active plan for member:", memberId);
    return;
  }

  const ref = snap.docs[0].ref;

  await ref.update({
    usedSlots: admin.firestore.FieldValue.increment(delta) 
  });
}
//helper func to increment/decrement ice bath credits
async function adjustIceBathUsage(memberId, delta) {
  const snap = await db
    .collection("icebath")
    .where("memberId", "==", memberId)
    .where("status", "==", "active")
    .get();

  if (snap.empty) {
    console.log("[IceBath] No active plan for member:", memberId);
    return;
  }
  const ref = snap.docs[0].ref;
  await ref.update({
    usedSlots: admin.firestore.FieldValue.increment(delta)
  });
}

exports.createAppointment = async (userId, branchId, data) => {
  const productId = data.productId.trim(); 
  const { resourceId, startTime } = data;

  console.log(`\n--- DEBUG START ---`);
  console.log(`[Request] Looking for Product ID: '${productId}'`);
  console.log(`[Config] Using Collection Name: '${PRODUCTS_COLLECTION}'`);
  const allProductsSnapshot = await db.collection(PRODUCTS_COLLECTION).get();
  const allProductIds = allProductsSnapshot.docs.map(doc => doc.id);
  console.log(` Found ${allProductIds.length} docs in '${PRODUCTS_COLLECTION}':`);
  console.log(allProductIds); 
  const productRef = db.collection(PRODUCTS_COLLECTION).doc(productId);
  const productDoc = await productRef.get();

  if (!productDoc.exists) {
    console.error(` The backend CANNOT see ID '${productId}'.`);
    console.error(`Possible Cause: You are connecting to the WRONG Firebase Project ID.`);
    throw new Error(`Product '${productId}' not found. Database contains: [${allProductIds.join(", ")}]`);
  }

  const product = productDoc.data();
  console.log(`[Success] Product Found: ${product.name}`);
  console.log(`--- DEBUG END ---\n`);
  if (!resourceId) {
    throw new Error("Resource ID is required.");
  }
  const duration = product.durationMinutes ? parseInt(product.durationMinutes) : 60;
  const endTime = calculateEndTime(startTime, duration);
  const isAvailable = await checkResourceAvailability(resourceId, startTime, endTime);
  if (!isAvailable) {
    throw new Error("The selected resource is not available at this time.");
  }
  const newAppointment = {
    memberId: userId,
    branchId: branchId,
    service: {
      type: product.type || "service",
      resourceId: resourceId,
      productId: productId,
      productName: product.name 
    },
    requestedSlot: { start: startTime, end: endTime },
    currentSlot: { start: startTime, end: endTime },
    proposedSlot: null,
    status: "pending",
    receptionistAction: { proposedBy: null, comment: "", proposedAt: null },
    memberResponse: { status: "none", comment: "", respondedAt: null },
    memberNotes: data.notes || "",
    createdAt: getISODate(),
    updatedAt: getISODate()
  };

  const ref = await db.collection(COLLECTION).add(newAppointment);
  if (product.type === "sauna") {
  await adjustSaunaUsage(userId, 1);      
}
else if (product.type === "icebath") { 
      await adjustIceBathUsage(userId, 1);
  }
  return { id: ref.id, ...newAppointment };
};
exports.getAppointments = async (filters) => {
  try {
    let query = db.collection(COLLECTION);

    if (filters.memberId) {
      query = query.where("memberId", "==", filters.memberId);
    }
    if (filters.branch) {
      query = query.where("branchId", "==", filters.branch);
    }

    const snapshot = await query.get();
    const docs = snapshot.docs.map(doc => {
      const d = doc.data();

      return {
        id: doc.id,
        type: d.service?.type,
        resourceId: d.service?.resourceId,
        productId: d.service?.productId,
        productName: d.service?.productName,
        start: d.currentSlot?.start || d.requestedSlot?.start,
        end: d.currentSlot?.end || d.requestedSlot?.end,
        proposedSlot: d.proposedSlot || null,
        status: d.status,
        notes: d.memberNotes || "",
        createdAt: d.createdAt,
        updatedAt: d.updatedAt
      };
    });
    return docs.sort((a, b) => new Date(b.start) - new Date(a.start));

  }catch (error) {
    console.error("Error fetching appointments:", error);
    throw error;
  }
};

// exports.acceptAppointment = async (id, staffId) => {
//   const ref = db.collection(COLLECTION).doc(id);
//   await ref.update({
//     status: "accepted",
//     "receptionistAction.proposedBy": staffId,
//     updatedAt: getISODate()
//   });
//   return { id, status: "accepted" };
// };

// exports.rejectAppointment = async (id, staffId, reason) => {
//   const ref = db.collection(COLLECTION).doc(id);
//   await ref.update({
//     status: "rejected",
//     "receptionistAction.proposedBy": staffId,
//     "receptionistAction.comment": reason,
//     updatedAt: getISODate()
//   });
//   return { id, status: "rejected" };
// };

exports.proposeReschedule = async (id, staffId, newStart, newEnd) => {
  const ref = db.collection(COLLECTION).doc(id);
  const doc = await ref.get();
  
  if (!doc.exists) throw new Error("Appointment not found");
  const data = doc.data();
  const isAvailable = await checkResourceAvailability(
    data.service.resourceId, 
    newStart, 
    newEnd, 
    id 
  );

  if (!isAvailable) throw new Error("Proposed slot is already taken.");

  await ref.update({
    status: "reschedule_pending",
    proposedSlot: { start: newStart, end: newEnd },
    "receptionistAction.proposedBy": staffId,
    "receptionistAction.proposedAt": getISODate(),
    updatedAt: getISODate()
  });
  return { id, status: "reschedule_pending", proposedSlot: { start: newStart, end: newEnd } };
};

exports.respondToReschedule = async (id, memberId, responseStatus, reason) => {
  const ref = db.collection(COLLECTION).doc(id);
  const doc = await ref.get();

  if (!doc.exists) throw new Error("Appointment not found");
  const data = doc.data();

  if (data.memberId !== memberId) {
    throw new Error("Unauthorized access to this appointment");
  }

  if (data.status !== "reschedule_pending") {
    throw new Error("No reschedule pending for this appointment");
  }

  const now = getISODate();

  const updates = {
    updatedAt: now,
    "memberResponse.respondedAt": now,
    "memberResponse.status": responseStatus,
  };

  if (responseStatus === "accept") {
    
    updates.status = "accepted";
    updates["service.status"] = "accepted";
    updates.currentSlot = data.proposedSlot || data.currentSlot;
    updates.proposedSlot = null;
    updates.memberNotes = "Reschedule accepted by member";
  } else {
    
    updates.status = "rejected";
    updates["service.status"] = "rejected";
    updates.proposedSlot = null;
    updates["memberResponse.comment"] = reason || "";
    updates.memberNotes = reason || "Reschedule rejected by member";
  }

  await ref.update(updates);

  return { id, ...updates };
};


exports.updateStatus = async (id, action, actorId) => {
  const ref = db.collection(COLLECTION).doc(id);
  const doc = await ref.get();
  if (!doc.exists) throw new Error("Appointment not found");

  const data = doc.data();
  const isSauna = data.service?.type === "sauna";
  const isIceBath = data.service?.type === "icebath";

  const updates = { updatedAt: getISODate() };

  switch (action) {
    case "accept":
      updates.status = "accepted";
      updates["receptionistAction.proposedBy"] = actorId;
      
      break;

    case "reject":
      updates.status = "rejected";
      updates["receptionistAction.proposedBy"] = actorId;
      
      break;

    case "complete":
      updates.status = "completed";
      break;

    case "cancel_by_member":
      updates.status = "cancelled_by_member";
      if (isSauna) {
        await adjustSaunaUsage(data.memberId, -1);
      }
      else if (isIceBath) { 
        await adjustIceBathUsage(data.memberId, -1);
      }
      break;

    case "cancel_by_staff":
      updates.status = "cancelled_by_staff";
      break;

    case "no_show":
      updates.status = "no_show";
      break;

    default:
      throw new Error("Invalid action");
  }

  await ref.update(updates);
  return { id, ...updates };
};

exports.getActiveSaunaPlan = async (memberId,branch) => {
  try {
    console.log(`[Service] Searching for active sauna plan for: ${memberId},branch: ${branch || "ANY"}`);

    let query = db
      .collection("sauna")
      .where("memberId", "==", memberId)
      .where("status", "==", "active");

    
    if (branch) {
      query = query.where("branch", "==", branch);
    }
    const snapshot = await query.get();
    if (snapshot.empty) {
      console.log("[Service] No active sauna plan found.");
      return null;
    }
    const doc = snapshot.docs[0];
    const data = doc.data();
    const toDate = (ts) => (ts && ts.toDate ? ts.toDate().toISOString() : null);

    const total = data.totalSlots || 0;
    const used = data.usedSlots || 0;

    const plan = {
      id: doc.id,
      productId: data.productId,
      name: data.name || "Sauna Package",
      status: data.status,
      branch: data.branch,
      startDate: toDate(data.startDate),
      endDate: toDate(data.endDate),
      totalSlots: total,
      usedSlots: used,
      remainingSlots: Math.max(0, total - used),
      month: data.month ?? null
    };
    // console.log("[Service] Sauna plan retrieved:", plan);
    return plan;
    

  } catch (error) {
    console.error("Error in getActiveSaunaPlan:", error);
    throw error;
  }
};

exports.getActiveIceBathPlan = async (memberId, branch) => {
  try {
    console.log(`[Service] Searching active icebath plan for: ${memberId}`);

    let query = db
      .collection("icebath") 
      .where("memberId", "==", memberId)
      .where("status", "==", "active");

    if (branch) {
      query = query.where("branch", "==", branch);
    }
    const snapshot = await query.get();
    if (snapshot.empty) return null;

    const doc = snapshot.docs[0];
    const data = doc.data();
    const toDate = (ts) => (ts && ts.toDate ? ts.toDate().toISOString() : null);

    const total = data.totalSlots || 0;
    const used = data.usedSlots || 0;

    return {
      id: doc.id,
      productId: data.productId,
      name: data.name || "Ice Bath Package",
      status: data.status,
      branch: data.branch,
      startDate: toDate(data.startDate),
      endDate: toDate(data.endDate),
      totalSlots: total,
      usedSlots: used,
      remainingSlots: Math.max(0, total - used),
      month: data.month ?? null
    };

  } catch (error) {
    console.error("Error in getActiveIceBathPlan:", error);
    throw error;
  }
};
