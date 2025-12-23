import React from "react";

const SubSessionItem = ({
    subSession,
    onAcceptSession,
    onRejectSession,
    onEditRating,
    formatDate,
}) => {
    return (
        <div
            className={`rounded-2xl p-4 sm:p-6 border-2 transition-all duration-300 ${subSession.isCompletedFromTrainer && subSession.isCompletedFromUser
                ? "bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 shadow-lg"
                : "bg-white border-gray-100 shadow-md hover:shadow-lg"
                }`}
        >
            {/* Header Section - Mobile Optimized */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-4">
                <div className="flex items-start space-x-3 sm:space-x-4">
                    <div className={`p-2 sm:p-3 rounded-xl flex-shrink-0 ${subSession.status === "completed"
                        ? "bg-green-100 text-green-600"
                        : subSession.status === "pending"
                            ? "bg-yellow-100 text-yellow-600"
                            : "bg-blue-100 text-blue-600"
                        }`}>
                        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="text-lg sm:text-xl font-bold text-gray-800 truncate">
                            Session #{subSession.subSessionNumber}
                        </h3>
                        <span className={`inline-flex items-center px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-semibold mt-1 ${subSession.status === "completed"
                            ? "bg-green-100 text-green-700"
                            : subSession.status === "pending"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-blue-100 text-blue-700"
                            }`}>
                            {subSession.status?.charAt(0).toUpperCase() + subSession.status?.slice(1)}
                        </span>
                    </div>
                </div>

                {subSession.isCompletedFromTrainer && subSession.isCompletedFromUser && (
                    <span className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-3 py-2 rounded-full text-xs sm:text-sm font-bold shadow-lg self-start sm:self-center">
                        ✅ Completed
                    </span>
                )}
            </div>

            {/* Completion Dates Section - Mobile Grid */}
            <div className="mb-4 sm:mb-6 grid grid-cols-1 gap-3 sm:gap-4">
                {/* Scheduled Date */}
                {subSession.slotDate && (
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                        <div className="bg-blue-500 p-2 rounded-lg flex-shrink-0">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm text-gray-600 font-medium">Scheduled Date</p>
                            <p className="text-xs sm:text-sm font-semibold text-gray-800 truncate">
                                {formatDate(subSession.slotDate)}
                            </p>
                        </div>
                    </div>
                )}

                {/* Trainer Completion Date */}
                {subSession.isCompletedFromTrainer && subSession.trainerCompletedAt && (
                    <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-xl border border-blue-200">
                        <div className="bg-blue-600 p-2 rounded-lg flex-shrink-0">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm text-blue-600 font-medium">Trainer Completed</p>
                            <p className="text-xs sm:text-sm font-semibold text-gray-800 truncate">
                                {formatDate(subSession.trainerCompletedAt)}
                            </p>
                        </div>
                    </div>
                )}

                {/* User Completion Date */}
                {subSession.isCompletedFromUser && subSession.userCompletedAt && (
                    <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-xl border border-green-200">
                        <div className="bg-green-600 p-2 rounded-lg flex-shrink-0">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm text-green-600 font-medium">Member Completed</p>
                            <p className="text-xs sm:text-sm font-semibold text-gray-800 truncate">
                                {formatDate(subSession.userCompletedAt)}
                            </p>
                        </div>
                    </div>
                )}

                {/* Final Completion Date */}
                {subSession.status === "completed" && subSession.completedAt && (
                    <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-xl border border-purple-200">
                        <div className="bg-purple-600 p-2 rounded-lg flex-shrink-0">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm text-purple-600 font-medium">Session Fully Completed</p>
                            <p className="text-xs sm:text-sm font-semibold text-gray-800 truncate">
                                {formatDate(subSession.completedAt)}
                            </p>
                        </div>
                    </div>
                )}

                {/* Rating Display */}
                {subSession.rating && (
                    <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-xl">
                        <div className="bg-yellow-500 p-2 rounded-lg flex-shrink-0">
                            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm text-gray-600 font-medium">Rating</p>
                            <div className="flex items-center space-x-1">
                                {[...Array(5)].map((_, i) => (
                                    <svg
                                        key={i}
                                        className={`w-3 h-3 sm:w-4 sm:h-4 ${i < subSession.rating ? "text-yellow-400" : "text-gray-300"}`}
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                ))}
                                <span className="text-xs sm:text-sm font-semibold text-gray-700 ml-1">
                                    ({subSession.rating}/5)
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </div>



            {/* Review Section */}
            {subSession.review && (
                <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-blue-50 rounded-xl border border-blue-100">
                    <p className="text-xs sm:text-sm text-gray-700">
                        <span className="font-semibold text-blue-700">Review:</span> {subSession.review}
                    </p>
                </div>
            )}

            {/* Action Buttons - Mobile Responsive */}
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">


                {subSession.isCompletedFromTrainer && !subSession.isCompletedFromUser && (
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                        <button
                            onClick={() => onAcceptSession(subSession.id)}
                            className="flex items-center justify-center space-x-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 text-sm sm:text-base flex-1"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            <span>Accept</span>
                        </button>
                        <button
                            onClick={() => onRejectSession(subSession.id)}
                            className="flex items-center justify-center space-x-2 bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 text-sm sm:text-base flex-1"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            <span>Reject</span>
                        </button>
                    </div>
                )}

                {subSession.isCompletedFromTrainer && subSession.isCompletedFromUser && (
                    <button
                        onClick={() => onEditRating(subSession)}
                        className="flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 text-sm sm:text-base w-full sm:w-auto"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        <span>{subSession.rating ? "Edit Rating" : "Add Rating"}</span>
                    </button>
                )}
            </div>

            {/* Mobile-only full date display for trainer completion */}
            {subSession.isCompletedFromTrainer && subSession.trainerCompletedAt && (
                <div className="sm:hidden text-center mt-3">
                    <span className="text-xs text-gray-500">
                        Completed on {formatDate(subSession.trainerCompletedAt)}
                    </span>
                </div>
            )}
        </div>
    );
};

export default SubSessionItem;