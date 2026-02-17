import React, { useState, useEffect } from 'react';
import { Star, X, Send, User as UserIcon, MessageSquare } from 'lucide-react';
import { User, Review } from '../types';
import { MOCK_REVIEWS } from '../constants';

interface ProductReviewsProps {
  productId: number;
  productName: string;
  user: User | null;
  onClose: () => void;
}

const ProductReviews: React.FC<ProductReviewsProps> = ({ productId, productName, user, onClose }) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [hoverRating, setHoverRating] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem(`gym_reviews_${productId}`);
    if (saved) {
      try {
        setReviews(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load reviews", e);
      }
    } else {
      // If no local reviews exist, load mock reviews for this product
      setReviews(MOCK_REVIEWS.filter(r => r.productId === productId));
    }
  }, [productId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newComment.trim()) return;

    const review: Review = {
      id: Date.now().toString(),
      productId,
      userEmail: user.email,
      userName: user.name,
      rating: newRating,
      comment: newComment.trim(),
      timestamp: Date.now()
    };

    const updatedReviews = [review, ...reviews];
    setReviews(updatedReviews);
    localStorage.setItem(`gym_reviews_${productId}`, JSON.stringify(updatedReviews));
    setNewComment('');
    setNewRating(5);
  };

  const getAverageRating = () => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / reviews.length).toFixed(1);
  };

  const getReviewerName = (review: Review) => {
    if (review.userName) return review.userName;
    if (review.userEmail) {
      // Obfuscate email: j***@gmail.com
      const [name, domain] = review.userEmail.split('@');
      return `${name.substring(0, 1)}***@${domain}`;
    }
    return 'Anonymous';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-6 border-b border-zinc-900 flex items-center justify-between bg-zinc-900/50 rounded-t-2xl">
          <div>
             <h2 className="text-xl font-bold text-white flex items-center gap-2">
               Reviews: <span className="text-red-500">{productName}</span>
             </h2>
             <div className="flex items-center gap-2 mt-1 text-sm text-gray-400">
               <div className="flex items-center text-yellow-500">
                 <span className="font-bold text-white mr-1">{getAverageRating()}</span>
                 <Star className="w-4 h-4 fill-current" />
               </div>
               <span>• {reviews.length} reviews</span>
             </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Add Review Section */}
          {user ? (
            <div className="bg-zinc-900/50 p-6 rounded-xl border border-zinc-800 mb-8">
              <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wide mb-4">Write a Review</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-1 mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="focus:outline-none transition-transform hover:scale-110"
                    >
                      <Star 
                        className={`w-6 h-6 ${
                          star <= (hoverRating || newRating) 
                            ? 'text-yellow-500 fill-current' 
                            : 'text-zinc-700'
                        }`} 
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-sm text-gray-400 font-medium">
                    {hoverRating || newRating} / 5
                  </span>
                </div>
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Share your thoughts about this product..."
                  className="w-full bg-black border border-zinc-800 rounded-lg p-3 text-white placeholder-zinc-600 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all min-h-[100px] resize-none"
                />
                <button
                  type="submit"
                  disabled={!newComment.trim()}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4" /> Post Review
                </button>
              </form>
            </div>
          ) : (
            <div className="bg-zinc-900/30 border border-zinc-800 border-dashed rounded-xl p-6 text-center mb-8">
              <p className="text-gray-400 mb-2">Please login to write a review</p>
            </div>
          )}

          {/* Reviews List */}
          <div className="space-y-4">
            {reviews.length === 0 ? (
               <div className="text-center py-10 text-gray-500">
                 <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-20" />
                 <p>No reviews yet. Be the first to share your experience!</p>
               </div>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="bg-zinc-900/30 p-5 rounded-xl border border-zinc-800/50">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center">
                        <UserIcon className="w-4 h-4 text-gray-400" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">
                          {getReviewerName(review)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(review.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center bg-zinc-950 px-2 py-1 rounded-lg border border-zinc-800">
                      <span className="text-yellow-500 font-bold text-sm mr-1">{review.rating}</span>
                      <Star className="w-3 h-3 text-yellow-500 fill-current" />
                    </div>
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed">{review.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductReviews;