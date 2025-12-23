import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../context/firebase";
import { useAuth } from "../context/AuthContext";

export function usePersonalTraining() {
    const { user } = useAuth();
    const [plan, setPlan] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user?.uid) {
            setPlan(null);
            setLoading(false);
            return;
        }

        setLoading(true);

        // Query for Active Personal Training Plan
        const q = query(
            collection(db, "personaltraining"),
            where("memberId", "==", user.uid),
            where("status", "==", "active")
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            if (!snapshot.empty) {
                const doc = snapshot.docs[0];
                const data = doc.data();

                setPlan({
                    id: doc.id,
                    ...data,

                    totalSlots: Number(data.totalSlots || 0),
                    usedSlots: Number(data.usedSlots || 0),
                    remainingSlots: Number(data.remainingSlots || 0),
                });
            } else {
                setPlan(null);
            }
            setLoading(false);
        }, (error) => {
            console.error("Error fetching PT plan:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    return { plan, loading };
}