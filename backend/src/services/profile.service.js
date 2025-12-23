const { db, admin } = require("../config/firebase");

// Fetch Member Details & Active Membership
exports.getProfileData = async (userId) => {
  try {
    // 1. Fetch Member Details
    const memberDoc = await db.collection("members").doc(userId).get();
    if (!memberDoc.exists) throw new Error("Member not found");
    const memberData = memberDoc.data();

    
    const membershipSnapshot = await db.collection("memberships")
      .where("memberId", "==", userId)
      .where("status", "==", "active")
      .orderBy("createdAt", "desc")
      .limit(1)
      .get();

    let membershipData = null;
    if (!membershipSnapshot.empty) {
      const doc = membershipSnapshot.docs[0];
      membershipData = { id: doc.id, ...doc.data() };
    }

    return { member: memberData, membership: membershipData };
  } catch (error) {
    throw error;
  }
};


exports.updateProfile = async (userId, updateData) => {
  try {
    const memberRef = db.collection("members").doc(userId);
    
    
    const dataToUpdate = {
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    await memberRef.update(dataToUpdate);
    return { success: true };
  } catch (error) {
    throw error;
  }
};