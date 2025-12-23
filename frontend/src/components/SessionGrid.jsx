import React from "react";

const SessionGrid = ({
    sessions,
    activeTab,
    onSessionSelect,
    getSessionStatusInfo,
    formatDate
}) => {
    const getStatusIcon = (status) => {
        switch (status) {
            case "active":
                return (
                    <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                );
            case "expired":
                return (
                    <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                );
            case "unrenewal":
                return (
                    <svg className="w-5 h-5 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                    </svg>
                );
            default:
                return (
                    <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                    </svg>
                );
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "active":
                return "bg-green-50 border-green-200 text-green-800";
            case "expired":
                return "bg-red-50 border-red-200 text-red-800";
            case "unrenewal":
                return "bg-gray-50 border-gray-200 text-gray-800";
            default:
                return "bg-gray-50 border-gray-200 text-gray-800";
        }
    };

    const getProgressColor = (completed, total) => {
        const percentage = (completed / total) * 100;
        if (percentage >= 80) return "bg-green-500";
        if (percentage >= 50) return "bg-yellow-500";
        return "bg-blue-500";
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {sessions.map((session) => {
                const statusInfo = getSessionStatusInfo(session);
                const completedSessions = session.completedSubSessions || 0;
                const totalSessions = session.totalSubSessions;
                const progressPercentage = (completedSessions / totalSessions) * 100;

                return (
                    <div
                        key={session.id}
                        className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:-translate-y-1 overflow-hidden group"
                        onClick={() => onSessionSelect(session)}
                    >
                        {/* Header Section */}
                        <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h2 className="text-xl font-bold mb-1 group-hover:text-blue-100 transition-colors">
                                        {session.trainerName}
                                    </h2>
                                    <p className="text-blue-100 text-sm opacity-90">Personal Trainer</p>
                                </div>
                                <div className="flex flex-col items-end">
                                    {session.isRenew && (
                                        <span className="bg-white text-purple-600 text-xs font-semibold px-3 py-1 rounded-full mb-2 shadow-sm">
                                            🔄 Renewed ({session.renewCount || 1}x)
                                        </span>
                                    )}
                                    <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(session.status)}`}>
                                        {getStatusIcon(session.status)}
                                        <span className="capitalize">{session.status}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Progress Section */}
                        <div className="px-6 pt-4">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-medium text-gray-700">Progress</span>
                                <span className="text-sm font-semibold text-gray-900">
                                    {completedSessions}/{totalSessions} sessions
                                </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2.5">
                                <div
                                    className={`h-2.5 rounded-full ${getProgressColor(completedSessions, totalSessions)} transition-all duration-500`}
                                    style={{ width: `${progressPercentage}%` }}
                                ></div>
                            </div>
                        </div>

                        {/* Details Section */}
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-50 rounded-lg">
                                        <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Start Date</p>
                                        <p className="text-sm font-medium text-gray-900">{formatDate(session.startDate)}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-orange-50 rounded-lg">
                                        <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">End Date</p>
                                        <p className="text-sm font-medium text-gray-900">{formatDate(session.endDate)}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Session Stats */}
                            <div className="bg-gray-50 rounded-lg p-4">
                                <div className="grid grid-cols-3 gap-4 text-center">
                                    <div>
                                        <p className="text-2xl font-bold text-blue-600">{completedSessions}</p>
                                        <p className="text-xs text-gray-600">Completed</p>
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-gray-400">{totalSessions - completedSessions}</p>
                                        <p className="text-xs text-gray-600">Remaining</p>
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-purple-600">{totalSessions}</p>
                                        <p className="text-xs text-gray-600">Total</p>
                                    </div>
                                </div>
                            </div>

                            {/* Expired Session Warning */}
                            {statusInfo.status === "expired" && (
                                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                    <div className="flex items-start gap-3">
                                        <div className="p-1 bg-yellow-100 rounded-full">
                                            <svg className="w-4 h-4 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-yellow-800 mb-1">Session Expired</p>
                                            <p className="text-xs text-yellow-700">
                                                This session has ended.{" "}
                                                {statusInfo.daysUntilDestruction > 0 ? (
                                                    <>Will be deleted in <strong>{statusInfo.daysUntilDestruction} days</strong>.</>
                                                ) : (
                                                    <>Will be deleted soon.</>
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Renewal Note */}
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                    <div className="p-1 bg-green-100 rounded-full">
                                        <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-green-800 mb-1">Renewal Benefit</p>
                                        <p className="text-xs text-green-700">
                                            Renew this session to carry forward <strong>{totalSessions - completedSessions} remaining sessions</strong> to your next package.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* CTA Button */}
                            <button className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-[1.02] shadow-sm group-hover:shadow-md">
                                View Session Details
                                <svg className="w-4 h-4 inline-block ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                        </div>
                    </div>
                );
            })}

            {/* Empty State */}
            {sessions.length === 0 && (
                <div className="col-span-full">
                    <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-12 text-center hover:border-gray-300 transition-colors">
                        <div className="max-w-md mx-auto">
                            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-3">
                                No {activeTab === "ongoing" ? "Ongoing" : "Previous"} Sessions
                            </h3>
                            <p className="text-gray-600 mb-8 text-lg">
                                {activeTab === "ongoing"
                                    ? "You don't have any active training sessions at the moment."
                                    : "Your previous training sessions will appear here."
                                }
                            </p>
                            <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
                                <p className="text-blue-800 font-medium">
                                    💡 Ready to start your fitness journey? Book a session with our expert trainers!
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SessionGrid;