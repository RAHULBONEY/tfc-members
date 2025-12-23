import React from "react";

const SessionTabs = ({ activeTab, onTabChange, ongoingCount, previousCount }) => {
    return (
        <div className="flex space-x-1 bg-gray-100 p-2 rounded-2xl mb-8">
            <button
                className={`flex items-center px-6 py-4 rounded-xl font-semibold transition-all duration-300 ${activeTab === "ongoing"
                        ? "bg-white text-blue-600 shadow-lg border border-blue-100"
                        : "text-gray-600 hover:text-gray-800 hover:bg-white/50"
                    }`}
                onClick={() => onTabChange("ongoing")}
            >
                <svg className={`w-5 h-5 mr-3 ${activeTab === "ongoing" ? "text-blue-500" : "text-gray-400"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Ongoing Sessions
                {ongoingCount > 0 && (
                    <span className={`ml-3 px-3 py-1 rounded-full text-sm font-bold ${activeTab === "ongoing"
                            ? "bg-blue-100 text-blue-600"
                            : "bg-gray-200 text-gray-600"
                        }`}>
                        {ongoingCount}
                    </span>
                )}
            </button>
            <button
                className={`flex items-center px-6 py-4 rounded-xl font-semibold transition-all duration-300 ${activeTab === "previous"
                        ? "bg-white text-purple-600 shadow-lg border border-purple-100"
                        : "text-gray-600 hover:text-gray-800 hover:bg-white/50"
                    }`}
                onClick={() => onTabChange("previous")}
            >
                <svg className={`w-5 h-5 mr-3 ${activeTab === "previous" ? "text-purple-500" : "text-gray-400"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Previous Sessions
                {previousCount > 0 && (
                    <span className={`ml-3 px-3 py-1 rounded-full text-sm font-bold ${activeTab === "previous"
                            ? "bg-purple-100 text-purple-600"
                            : "bg-gray-200 text-gray-600"
                        }`}>
                        {previousCount}
                    </span>
                )}
            </button>
        </div>
    );
};

export default SessionTabs;