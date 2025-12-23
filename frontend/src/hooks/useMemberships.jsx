
import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../context/firebase";
import { useMember } from "../context/MemberContext";

export const useMemberships = () => {
  const { member } = useMember();
  const [data, setData] = useState([]);

  useEffect(() => {
    if (!member?.memberId) return;

    const ref = collection(db, "memberships");
    const q = query(ref, where("memberId", "==", member.memberId));

    const unsub = onSnapshot(q, snap => {
      setData(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    return () => unsub();
  }, [member?.memberId]);

  return data;
};
