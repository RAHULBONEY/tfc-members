import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,   
} from "firebase/firestore";
import { db } from "../context/firebase";
import { useMember } from "../context/MemberContext";

export function usePersonalTraining() {
  const { member } = useMember();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [plan, setPlan] = useState(null);

  useEffect(() => {
    
    if (!member || !member.id) {
      setPlan(null);
      return;
    }

    setLoading(true);
    setError(null);

    const col = collection(db, "personaltraining");
    const q = query(col, where("memberId", "==", member.id));

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        setLoading(false);

        if (snap.empty) {
          setPlan(null);
          return;
        }

        const docSnap = snap.docs[0];
        const data = docSnap.data();

        const start = data.startDate?.toDate?.() ?? null;
        const end = data.endDate?.toDate?.() ?? null;

        const totalSlots = data.totalSlots ?? 0;
        const usedSlots = data.usedSlots ?? 0;
       
         const remainingSlots = Math.max((totalSlots ?? 0) - (usedSlots ?? 0), 0);

        setPlan({
          id: docSnap.id,
          status: data.status,
          branch: data.branch,
          trainerName: data.trainerName,
          trainerId: data.trainerId,
          productId: data.productId,
          amount: data.amount,
          amountInclTax: data.amountInclTax,
          taxAmount: data.taxAmount,
          month: data.month,
          slotsPerMonth: data.slotsPerMonth,
          totalSlots,
          usedSlots,
          remainingSlots,
          startDate: start,
          endDate: end,
          raw: data,
        });
      },
      (err) => {
        console.error("usePersonalTraining realtime error:", err);
        setLoading(false);
        setError(err);
        setPlan(null);
      }
    );

    
    return () => unsubscribe();
  }, [member?.id]);

  return { member, loading, error, plan };
}
