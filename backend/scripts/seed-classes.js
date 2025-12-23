
const { db } = require("../src/config/firebase");
const { Timestamp } = require("firebase-admin/firestore");


const TEACHER_NAMES = [
  "Mayur", "Rohan", "Suresh", "Amit", "Nikhil", 
  "Kavita", "Priya", "Neha", "Sanjay", "Deepak",
  "Vikas", "Meera", "Anjali", "Shreya", "Pooja"
];

// Class types
const CLASS_TYPES = [
  "Yoga",
  "Zumba",
  "HIIT",
  "Strength Training",
  "CrossFit",
  "Spinning"
];

// Generate random teacher name + id
function generateTeacher() {
  const name = TEACHER_NAMES[Math.floor(Math.random() * TEACHER_NAMES.length)];
  const id = db.collection("_tmp").doc().id; // auto-generated Firestore ID
  return { teacherId: id, teacherName: name };
}

// Fetch members from "members" collection
async function getMembers() {
  const snap = await db.collection("members").get();

  if (snap.empty) throw new Error("No members found in 'members' collection.");

 
  return snap.docs.map((doc) => ({
    name: doc.data().name || "",
    userId: doc.id,
  }));
}

async function seedClasses() {
  const members = await getMembers();
  const now = Timestamp.now();

  const batch = db.batch();

  CLASS_TYPES.forEach((className) => {
    const classRef = db.collection("classes").doc(); 
    const { teacherId, teacherName } = generateTeacher();

    const startTime = Timestamp.fromDate(
      new Date(Date.now() + Math.floor(Math.random() * 5) * 86400000) 
    );

    batch.set(classRef, {
      className,
      branch: "Ulwe",
      teacherId,
      teacherName,
      slots: String(10 + Math.floor(Math.random() * 15)), 
      startTime,

      members,

      createdAt: now,
      updatedAt: now,
    });
  });

  await batch.commit();
  console.log(`✅ Seeded ${CLASS_TYPES.length} classes with auto IDs`);
}

seedClasses()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Error seeding classes:", err);
    process.exit(1);
  });
