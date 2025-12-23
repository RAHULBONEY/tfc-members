export const MOCK_DATA = {
  user: {
    name: "Amit Jadhav",
    email: "amit.jadhav@sanpada.com",
    phone: "+91 98765 43210",
    avatar: "AJ",
    weight: "78 kg",
    height: "178 cm",
    goal: "Hypertrophy",
  },
  stats: {
    sessionsTotal: 16,
    sessionsUsed: 4,
    ptTotal: 20,
    ptUsed: 8,
  },
  sessionHistory: [
    { id: "HIST-01", date: "2025-11-10", time: "07:00 AM", type: "PT", trainer: "Tushar", status: "Completed", duration: "60 min" },
    { id: "HIST-02", date: "2025-11-12", time: "06:00 PM", type: "Gym", status: "Completed", duration: "90 min" },
  ],
  ptHistory: [
    { id: "PT-01", date: "2025-11-10", focus: "Legs & Mobility", notes: "Increased squat to 80kg", rating: 5 },
    { id: "PT-02", date: "2025-11-05", focus: "Upper Body Push", notes: "Form needs work on bench press", rating: 4 },
  ],
  upcoming: [
    { id: 1, type: "PT", title: "Leg Day Focus", time: "07:00 AM", date: "Tomorrow", trainer: "Tushar", status: "Upcoming" },
    { id: 2, type: "Sauna", title: "Recovery Session", time: "08:30 AM", date: "Tomorrow", status: "Upcoming" },
  ],
  membership: {
    plan: "Titanium Annual",
    price: "₹18,000 / year",
    renewalDate: "2025-12-31",
    status: "Active", // Try changing to "Expired" or "None" to test edge cases
    invoices: [
      { id: "INV-2025-001", date: "2025-01-01", amount: "₹18,000", status: "Paid" },
      { id: "INV-2024-001", date: "2024-01-01", amount: "₹16,000", status: "Paid" },
    ]
  },
  wellnessSlots: ["06:00 AM", "07:00 AM", "08:00 AM", "05:00 PM", "06:00 PM", "07:00 PM"],
};