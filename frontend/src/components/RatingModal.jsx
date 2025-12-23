import React from "react";

const RatingModal = ({
    isOpen,
    rating,
    review,
    onRatingChange,
    onReviewChange,
    onSubmit,
    onClose,
}) => {
    if (!isOpen) return null;



    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md transform transition-all duration-300 scale-100">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 rounded-t-3xl text-white">
                    <div className="flex items-center justify-between">
                        <h3 className="text-2xl font-bold">Rate Your Session</h3>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/20 rounded-full transition-colors duration-200"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6">
                    {/* Rating Section */}
                    <div className="mb-6">
                        <label className="block text-lg font-semibold text-gray-800 mb-4 text-center">
                            Rating
                        </label>
                        <div className="flex justify-center space-x-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => onRatingChange(star)}
                                    className="transform transition-all duration-300 hover:scale-110 focus:outline-none"
                                >
                                    <span className={`text-4xl ${star <= rating ? "text-yellow-400 drop-shadow-lg" : "text-gray-300"}`}>
                                        {star <= rating ? "★" : "☆"}
                                    </span>
                                </button>
                            ))}
                        </div>
                        <div className="text-center mt-3">
                            <span className="text-sm font-medium text-gray-600">
                                {rating > 0 ? `${rating} star${rating > 1 ? 's' : ''}` : "Select your rating"}
                            </span>
                        </div>
                    </div>

                    {/* Review Section */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                            Your Review (Optional)
                        </label>
                        <textarea
                            value={review}
                            onChange={(e) => onReviewChange(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 resize-none"
                            rows="4"
                            placeholder="Share your experience with this session..."
                        ></textarea>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex space-x-3">
                        <button
                            onClick={onClose}
                            className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 hover:border-gray-400 transition-all duration-200"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onSubmit}
                            disabled={rating === 0}
                            className={`flex-1 px-6 py-3 rounded-xl font-semibold text-white transition-all duration-200 ${rating === 0
                                ? "bg-gray-400 cursor-not-allowed"
                                : "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl transform hover:scale-105"
                                }`}
                        >
                            Submit Rating
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RatingModal;