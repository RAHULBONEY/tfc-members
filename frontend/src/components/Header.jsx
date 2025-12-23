import React from "react";

const Header = ({ user, onSignOut, sessions }) => {


    const calculateSessionStats = () => {
        const totalSessions = sessions.reduce((total, session) => {
            return total + (session.totalSubSessions || 0);
        }, 0);

        const completedSessions = sessions.reduce((total, session) => {
            return total + (session.completedSubSessions || 0);
        }, 0);

        const progressPercentage = totalSessions > 0 ? (completedSessions / totalSessions) * 100 : 0;

        return {
            totalSessions,
            completedSessions,
            progressPercentage: Math.round(progressPercentage)
        };
    };

    const { totalSessions, completedSessions, progressPercentage } = calculateSessionStats();

    return (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 sm:p-8 mb-8">
            <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between">

                <div className="lg:hidden absolute top-0 right-0 mb-4">
                    <button
                        onClick={onSignOut}
                        className="group bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md transition-all duration-200 flex items-center space-x-1"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        <span>Sign Out</span>
                    </button>
                </div>

                {/* User Welcome Section */}
                <div className="flex items-center space-x-4 sm:space-x-6 pt-14 lg:pt-0 mb-6 lg:mb-0">
                    {/* Avatar with Gradient */}
                    <div className="relative">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                            <svg className="w-8 h-8 sm:w-10 sm:h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                            </svg>
                        </div>
                    </div>
                    {/* User Info */}
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                            Hello, {user?.fullName}!
                        </h1>
                        <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-6">
                            {/* Email */}
                            <div className="flex items-center space-x-2">
                                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                                <span className="text-sm sm:text-base text-gray-600 font-medium">{user?.email}</span>
                            </div>
                            {/* Mobile */}
                            <div className="flex items-center space-x-2">
                                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                </svg>
                                <span className="text-sm sm:text-base text-gray-600 font-medium">{user?.mobile}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Action Section */}
                <div className="hidden lg:flex items-center space-x-4">
                    {/* Quick Stats with Actual Data */}
                    <div className="flex items-center space-x-6 bg-gray-50 rounded-xl px-4 py-3">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-gray-900">{totalSessions}</div>
                            <div className="text-xs text-gray-500">Total Sessions</div>
                        </div>
                        <div className="h-8 w-px bg-gray-300"></div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-green-600">{completedSessions}</div>
                            <div className="text-xs text-gray-500">Completed</div>
                        </div>
                    </div>

                    {/* Sign Out Button */}
                    <button
                        onClick={onSignOut}
                        className="group bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 flex items-center space-x-2"
                    >
                        <svg className="w-5 h-5 group-hover:rotate-90 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        <span>Sign Out</span>
                    </button>
                </div>
            </div>

            {/* Progress Bar Section with Actual Data */}
            <div className="mt-6 border-t border-gray-100 pt-4">
                <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">
                        Overall Progress ({completedSessions}/{totalSessions} sessions)
                    </span>
                    <span className="text-sm font-semibold text-gray-900">
                        {progressPercentage}% Complete
                    </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                        className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${progressPercentage}%` }}
                    ></div>
                </div>
            </div>
        </div>
    );
};

export default Header;