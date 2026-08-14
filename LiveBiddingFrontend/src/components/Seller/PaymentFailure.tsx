import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';

export default function PaymentFailure() {
  const navigate = useNavigate();

  return (
    <div className="h-screen flex flex-col items-center justify-center p-6 bg-gray-50 text-center">
      <AlertCircle className="text-red-500 mb-4" size={64} />
      <h2 className="text-3xl font-bold text-gray-900 mb-2">Payment Failed</h2>
      <p className="text-gray-500 mb-8">The transaction was cancelled or declined.</p>
      <button onClick={() => navigate('/find-doctors')} className="bg-gray-900 text-white px-8 py-3 rounded-xl font-bold transition-all">Try Again</button>
    </div>
  );
}