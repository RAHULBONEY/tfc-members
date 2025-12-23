const { db, admin } = require("../config/firebase");
const getStartOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

//get active plan for member
exports.getMemberPlan = async (memberId) => {
  const snapshot = await db
    .collection("personaltraining")
    .where("memberId", "==", memberId)
    .where("status", "==", "active")
    .limit(1)
    .get();
  console.log("Snapshot:", snapshot);
  if (snapshot.empty) return null;
  return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
};

//get active plans for trainer
exports.getTrainerPlans = async (trainerId) => {
  const snapshot = await db
    .collection("personaltraining")
    .where("trainerId", "==", trainerId)
    .where("status", "==", "active")
    .get();

  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

//fetch subsessions for previous subsessions functi
// exports.getSubSessions = async (queryObj) => {
//   let query = db.collectionGroup("subSessions");

//   if (queryObj.trainerId) {
//     query = query.where("trainerId", "==", queryObj.trainerId);
//   }
//   if (queryObj.memberId) {
//     query = query.where("memberId", "==", queryObj.memberId);
//   }

//   if (queryObj.status) {
//     // This is tricky as we have trainerStatus and memberStatus.
//     // Usually handled by client-side filtering or specific params.
//   }

//   const snapshot = await query.get();

//   //sort by sessionDate
//   const sessions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
//   return sessions.sort((a, b) => b.sessionDate.toMillis() - a.sessionDate.toMillis());
// };
// fetch subsessions for trainer/member without collectionGroup
exports.getSubSessions = async (queryObj) => {
  const sessions = [];

  // 1. base: PT plans for this trainer/member
  let plansQuery = db
    .collection("personaltraining")
    .where("status", "==", "active");

  if (queryObj.trainerId) {
    plansQuery = plansQuery.where("trainerId", "==", queryObj.trainerId);
  }
  if (queryObj.memberId) {
   // console.log(queryObj.memberId);
    plansQuery = plansQuery.where("memberId", "==", queryObj.memberId);
  }

  const plansSnap = await plansQuery.get();

  // 2. for each plan, read its subSessions subcollection
  for (const planDoc of plansSnap.docs) {
    const ptPlanId = planDoc.id;
    const subSnap = await planDoc.ref.collection("sessions").get();

    subSnap.forEach((doc) => {
      sessions.push({
        id: doc.id,
        ptPlanId,
        ...doc.data(),
      });
    });
  }

  // 3. sort by sessionDate desc
  return sessions.sort(
    (a, b) => b.date.toMillis() - a.date.toMillis()
  );
};

//trainer marks session as completed
exports.trainerCompleteSession = async (
  ptPlanId,
  subSessionId,
  trainerId,
  notes
) => {
  const subSessionRef = db
    .collection("personaltraining")
    .doc(ptPlanId)
    .collection("subSessions")
    .doc(subSessionId);

  const doc = await subSessionRef.get();
  if (!doc.exists) throw new Error("Session not found");

  const data = doc.data();
  if (data.trainerId !== trainerId) throw new Error("Unauthorized trainer");
  if (data.trainerStatus === "completed") {
    if (notes) await subSessionRef.update({ trainerNotes: notes });
    return { ...data, trainerNotes: notes };
  }

  const updateData = {
    trainerStatus: "completed",
    trainerNotes: notes || data.trainerNotes || "",
  };

  await subSessionRef.update(updateData);
  return { ...data, ...updateData };
};

//member marks session as completed and adds review
exports.memberCompleteSession = async (
  ptPlanId,
  subSessionId,
  memberId,
  review
) => {
  const ptPlanRef = db.collection("personaltraining").doc(ptPlanId);
  const subSessionRef = ptPlanRef.collection("sessions").doc(subSessionId);
  //using runTransaction for atomicity
  return await db.runTransaction(async (t) => {
    const ptDoc = await t.get(ptPlanRef);
    const sessionDoc = await t.get(subSessionRef);

    if (!ptDoc.exists || !sessionDoc.exists)
      throw new Error("Plan or Session not found");

    const ptData = ptDoc.data();
    const sessionData = sessionDoc.data();
    if (sessionData.trainerStatus !== "completed")
      throw new Error("Trainer has not completed this session yet");
    if (sessionData.memberStatus === "completed")
      throw new Error("Session already completed by member");
    if (ptData.usedSlots >= ptData.totalSlots)
      throw new Error("Plan has no remaining slots");
    const newUsedSlots = (ptData.usedSlots || 0) + 1;
    const newRemainingSlots = ptData.totalSlots - newUsedSlots;

    t.update(subSessionRef, {
      memberStatus: "completed",
      status: "completed",
      memberReview: {
        stars: review.stars,
        text: review.text || "",
      },
    });

    t.update(ptPlanRef, {
      usedSlots: newUsedSlots,
      remainingSlots: newRemainingSlots,

      status: newRemainingSlots === 0 ? "completed" : ptData.status,
    });

    return { success: true };
  });
};

//member rejects the session
exports.memberRejectSession = async (
  ptPlanId,
  subSessionId,
  memberId,
  reason
) => {
  const subSessionRef = db
    .collection("personaltraining")
    .doc(ptPlanId)
    .collection("subSessions")
    .doc(subSessionId);

  const doc = await subSessionRef.get();
  if (!doc.exists) throw new Error("Session not found");
  if (doc.data().memberId !== memberId) throw new Error("Unauthorized");

  if (doc.data().memberStatus === "completed")
    throw new Error("Cannot reject an already completed session");

  await subSessionRef.update({
    memberStatus: "rejected",
    memberRejectReason: reason,
  });

  return { success: true };
};

//cron job to generate daily sessions
async function generateDailySessions() {
  const now = new Date();
  //   console.log("[PT] generateDailySessions at", now.toISOString());

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  //   console.log("[PT] Today (start of day) =", today.toISOString());

  const snapshot = await db
    .collection("personaltraining") // check this name matches Firestore exactly
    .where("status", "==", "active")
    .get();

  //   console.log("[PT] Active PT plans found:", snapshot.size);

  let generated = 0;

  for (const doc of snapshot.docs) {
    const plan = doc.data();
    const ptId = doc.id;

    const start = plan.startDate.toDate
      ? plan.startDate.toDate()
      : new Date(plan.startDate);
    const end = plan.endDate.toDate
      ? plan.endDate.toDate()
      : new Date(plan.endDate);

    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    // console.log(
    //   `[PT] Plan ${ptId}: start=${start.toISOString()}, end=${end.toISOString()}, totalSlots=${plan.totalSlots}, usedSlots=${plan.usedSlots}`
    // );

    const inRange = today >= start && today <= end;
    console.log(`[PT] Plan ${ptId}: inRange=${inRange}`);

    if (!inRange) continue;

    // Check if subsession for today already exists
    const subSessionsRef = db
      .collection("personaltraining")
      .doc(ptId)
      .collection("subSessions");

    const existingForToday = await subSessionsRef
      .where("sessionDate", ">=", admin.firestore.Timestamp.fromDate(today))
      .where(
        "sessionDate",
        "<",
        admin.firestore.Timestamp.fromDate(
          new Date(today.getTime() + 24 * 60 * 60 * 1000)
        )
      )
      .get();

    // console.log(
    //   `[PT] Plan ${ptId}: existing subsessions for today =`,
    //   existingForToday.size
    // );

    if (!existingForToday.empty) continue;

    if (plan.usedSlots >= plan.totalSlots) {
      console.log(
        `[PT] Plan ${ptId}: Skipping, usedSlots >= totalSlots (${plan.usedSlots}/${plan.totalSlots})`
      );
      continue;
    }

    const sessionDate = new Date(today);
    const sessionDocRef = subSessionsRef.doc();

    await sessionDocRef.set({
      id: sessionDocRef.id,
      memberId: plan.memberId,
      trainerId: plan.trainerId,
      memberStatus: "accept",
      trainerStatus: "accept",
      memberRejectReason: null,
      commissionPerSlot: plan.commissionPerSlot,
      commissionIsSent: false,
      memberReview: null,
      trainerNotes: "",
      sessionDate: admin.firestore.Timestamp.fromDate(sessionDate),
      createdAt: admin.firestore.Timestamp.now(),
      createdBy: plan.trainerId,
    });

    // console.log(`[PT] Plan ${ptId}: created subsession ${sessionDocRef.id}`);
    generated++;
  }

  //   console.log("[PT] Total subsessions generated today:", generated);

  return { generated };
}
module.exports.generateDailySessions = generateDailySessions;
