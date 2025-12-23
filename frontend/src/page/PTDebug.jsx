
import React from "react";
import { useTheme } from "../context/ThemeContext";
import { usePersonalTraining } from "../hooks/usePersonalTraining";

const PTDebug = () => {
  const { theme } = useTheme();
  const { member, loading, error, plan } = usePersonalTraining();
console.log("PTDebug:", { member, loading, error, plan });
  const debugData = {
    member,
    loading,
    error: error ? error.message : null,
    plan,
  };

  return (
    <div className="space-y-4">
      <h2 className={`text-xl font-bold ${theme.text}`}>Personal Training Debug</h2>

      <pre
        className="p-4 rounded-xl bg-slate-900 text-slate-50 text-xs overflow-auto"
        style={{ maxHeight: "70vh" }}
      >
        {JSON.stringify(debugData, null, 2)}
      </pre>
    </div>
  );
};

export default PTDebug;
