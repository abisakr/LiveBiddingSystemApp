import React from 'react';
import { MessageSquare, Mail, Calendar, User, Quote } from 'lucide-react';
import type { AdminFeedback } from '../../types/auth';

interface Props {
  feedbacks: AdminFeedback[];
}

export default function FeedbackManagement({ feedbacks }: Props) {
  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
          <div>
            <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">User Feedbacks</h2>
            <p className="text-gray-500 text-sm font-medium">Review thoughts and suggestions from your users</p>
          </div>
          <div className="bg-purple-100 text-purple-700 px-4 py-2 rounded-2xl font-black text-xs uppercase shadow-sm">
            Total: {feedbacks.length}
          </div>
        </div>

        {feedbacks.length === 0 ? (
          <div className="p-20 text-center">
            <MessageSquare size={48} className="mx-auto text-gray-200 mb-4" />
            <p className="text-gray-400 font-bold uppercase text-xs tracking-widest">No feedback received yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-8">
            {feedbacks.map((f) => (
              <div 
                key={f.feedbackId} 
                className="group relative bg-gray-50 p-8 rounded-[2rem] border border-transparent hover:border-purple-200 hover:bg-white hover:shadow-xl transition-all duration-300"
              >
                {/* Decorative Quote Icon */}
                <Quote className="absolute top-6 right-8 text-purple-100 group-hover:text-purple-200 transition-colors" size={40} />
                
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold shadow-lg shadow-purple-100">
                      {f.email.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <Mail size={12} className="text-purple-400" />
                        <span className="text-xs font-black text-gray-900 truncate max-w-[150px]">{f.email}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Calendar size={12} className="text-gray-400" />
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                          {new Date(f.createdDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-gray-600 font-medium leading-relaxed italic text-sm border-l-4 border-purple-200 pl-4 py-1">
                    "{f.description}"
                  </p>
                  
                  <div className="flex justify-end pt-2">
                    <span className="text-[10px] font-black text-purple-600 bg-purple-50 px-3 py-1 rounded-full uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                      Verified User
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}