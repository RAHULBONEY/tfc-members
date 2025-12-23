
import React, { createContext, useContext, useEffect, useState } from "react";

const MemberContext = createContext(null);

export const MemberProvider = ({ initialMember = null, children }) => {
  const [member, setMember] = useState(() => {
    
    try {
      const raw = localStorage.getItem("memberUser");
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    
    return initialMember;
  });

  
  useEffect(() => {
    if (initialMember) {
      setMember(initialMember);
      try {
        localStorage.setItem("memberUser", JSON.stringify(initialMember));
      } catch (_) {}
    }
  }, [initialMember]);

  return (
    <MemberContext.Provider value={{ member, setMember }}>
      {children}
    </MemberContext.Provider>
  );
};

export const useMember = () => useContext(MemberContext);
