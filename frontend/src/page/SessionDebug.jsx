import React from "react";
import { useTheme } from "../context/ThemeContext";
import { useMember } from "../context/MemberContext";
import { useSessions } from "../hooks/useSessions";

const SessionsDebug = () => {
  const { theme } = useTheme();
  const { member } = useMember();
  const { sessions, loading, error } = useSessions();

  return (
    <div className="p-4">
      <h2 className={`text-xl font-bold mb-4 ${theme.text}`}>Sessions Debug</h2>

      <pre className="text-xs bg-slate-900 text-slate-100 p-3 rounded mb-4 overflow-x-auto">
        {JSON.stringify(
          {
            member,
            loading,
            error: error ? error.message : null,
            sessions,
          },
          null,
          2
        )}
      </pre>
    </div>
  );
};

export default SessionsDebug;
