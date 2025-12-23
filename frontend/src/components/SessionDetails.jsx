import React from "react";
import SubSessionItem from "./SubSessionItem";

const SessionDetails = ({
    selectedSession,
    selectedSessionData,
    subSessions,
    onBack,
    onAcceptSession,
    onRejectSession,
    onEditRating,
    getVisibleSubSessions,
    formatDate,
}) => {

    console.log("Selected Session:", selectedSession);
    console.log("Start Date:", selectedSession.startDate);
    console.log("End Date:", selectedSession.endDate);
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
            {/* Back Button */}
            <button
                onClick={onBack}
                className="mb-8 group flex items-center text-gray-700 hover:text-blue-600 transition-all duration-300 bg-white rounded-xl px-6 py-3 shadow-lg hover:shadow-xl border border-gray-200 hover:border-blue-300"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 mr-3 group-hover:-translate-x-1 transition-transform"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                >
                    <path
                        fillRule="evenodd"
                        d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                        clipRule="evenodd"
                    />
                </svg>
                Back to All Sessions
            </button>

            {/* Session Header Card */}
            <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8 border border-gray-100">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-3xl font-bold text-gray-800 mb-2">
                            {selectedSession.trainerName}
                        </h2>
                        {selectedSession.isRenew && (
                            <span className="inline-block bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-semibold px-4 py-2 rounded-full shadow-lg">
                                🔄 Renewed ({selectedSession.renewCount || 1}x)
                            </span>
                        )}
                    </div>
                    <div className="text-right">
                        <div className="bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-semibold border border-green-200">
                            {selectedSession.status?.charAt(0).toUpperCase() + selectedSession.status?.slice(1)}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <div className="flex items-center space-x-4 p-4 bg-blue-50 rounded-xl border border-blue-100">
                            <div className="bg-blue-500 p-3 rounded-lg">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 font-medium">Start Date</p>
                                <p className="text-lg font-semibold text-gray-800">{formatDate(selectedSession.startDate)}</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4 p-4 bg-green-50 rounded-xl border border-green-100">
                            <div className="bg-green-500 p-3 rounded-lg">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 font-medium">Completed Sessions</p>
                                <p className="text-lg font-semibold text-gray-800">{selectedSessionData?.completedSubSessions || 0}</p>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div className="flex items-center space-x-4 p-4 bg-orange-50 rounded-xl border border-orange-100">
                            <div className="bg-orange-500 p-3 rounded-lg">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 font-medium">End Date</p>
                                <p className="text-lg font-semibold text-gray-800">{formatDate(selectedSession.endDate)}</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4 p-4 bg-purple-50 rounded-xl border border-purple-100">
                            <div className="bg-purple-500 p-3 rounded-lg">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 font-medium">Total Sessions</p>
                                <p className="text-lg font-semibold text-gray-800">{selectedSession.totalSubSessions}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Sub-Sessions Section */}
            <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100">
                <div className="flex items-center space-x-3 mb-8">
                    <div className="bg-blue-500 p-3 rounded-xl">
                        <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-gray-800">Training Sessions</h3>
                        <p className="text-gray-600">Manage your individual training sessions</p>
                    </div>
                </div>

                <div className="space-y-6">
                    {getVisibleSubSessions(subSessions, selectedSessionData).length === 0 ? (
                        <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300">
                            <div className="w-20 h-20 mx-auto mb-4 bg-gray-200 rounded-full flex items-center justify-center">
                                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h4 className="text-xl font-semibold text-gray-700 mb-2">
                                {selectedSessionData?.startDate && new Date() < selectedSessionData.startDate.toDate()
                                    ? "Session Not Started Yet"
                                    : "No Sessions Available"
                                }
                            </h4>
                            <p className="text-gray-500 max-w-md mx-auto">
                                {selectedSessionData?.startDate && new Date() < selectedSessionData.startDate.toDate()
                                    ? "Your training sessions will appear here once the session begins."
                                    : "All your training sessions will be displayed here."
                                }
                            </p>
                        </div>
                    ) : (
                        getVisibleSubSessions(subSessions, selectedSessionData).map(
                            (subSession) => (
                                <SubSessionItem
                                    key={subSession.id}
                                    subSession={subSession}
                                    onAcceptSession={onAcceptSession}
                                    onRejectSession={onRejectSession}
                                    onEditRating={onEditRating}
                                    formatDate={formatDate}
                                />
                            )
                        )
                    )}
                </div>
            </div>
        </div>
    );
};

export default SessionDetails;