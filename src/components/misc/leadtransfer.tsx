/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect } from 'react';
import { Shirt, X, CheckCircle, AlertCircle, Target } from 'lucide-react';
import { UserContext } from '@/state';
import { Opportunity } from '@/lib/types/common';

interface LeadTransferComponentProps {
  opportunity: Opportunity;
  onTransferSuccess?: () => void;
}

interface Toast {
  id: number;
  message: string;
  type: 'error' | 'success' | 'warning' | 'info';
}

const LeadTransferComponent: React.FC<LeadTransferComponentProps> = ({
  opportunity,
  onTransferSuccess = () => {},
}) => {
  const [showLeadTransferSection, setShowLeadTransferSection] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const user = UserContext();
  const [selectedCategory, setSelectedCategory] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    // Hide Lead Transfer Section if Isreassigned is True
    if (opportunity.isreassigned == true) {
      setShowLeadTransferSection(false);
    }
  }, [opportunity.isreassigned]);

  const showToast = (message: string, type: Toast['type'] = 'error') => {
    const id = Date.now();
    const newToast: Toast = { id, message, type };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 4000);
  };

  const removeToast = (id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const handleLeadTransferSaree = async () => {
    // Validate notes are mandatory
    if (!notes.trim()) {
      showToast('Notes are required', 'error');
      return;
    }

    try {
      const response = await fetch('/api/leadtransfer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          current_opp_id: opportunity.opportunity_id,
          buyer: opportunity.phone_number,
          status: opportunity.status,
          task: opportunity.task,
          requirement: opportunity.preferred_product,
          assigned_to: 'saree',
          priority: opportunity.priority,
          notes: notes,
          created_at: new Date().toISOString(),
          name: opportunity.name,
          location: opportunity.location,
          score: opportunity.score,
          source: 'Transfered Lead',
          type_of_retailer: opportunity.type_of_retailer,
          opportunity_touched: 'false',
          context_transfer_link: opportunity.context_transfer_link,
          author: user.firebaseUserState.email,
        }),
      });

      if (!response.ok) {
        showToast('Failed to transfer lead', 'warning');
      } else {
        showToast('Lead transferred successfully to Saree', 'success');
        setShowLeadTransferSection(false);
        onTransferSuccess();
      }
    } catch (error) {
      showToast('Error transferring lead', 'error');
      console.error('Error transferring lead:', error);
    }
  };

  const handleLeadTransferReadymade = async () => {
    // Validate notes are mandatory
    if (!notes.trim()) {
      showToast('Notes are required', 'error');
      return;
    }

    try {
      const response = await fetch('/api/leadtransfer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          current_opp_id: opportunity.opportunity_id,
          buyer: opportunity.phone_number,
          status: opportunity.status,
          task: opportunity.task,
          requirement: opportunity.preferred_product,
          assigned_to: 'readymade',
          priority: opportunity.priority,
          notes: notes,
          created_at: new Date().toISOString(),
          name: opportunity.name,
          location: opportunity.location,
          score: opportunity.score,
          source: 'Transfered Lead',
          type_of_retailer: opportunity.type_of_retailer,
          opportunity_touched: 'false',
          context_transfer_link: opportunity.context_transfer_link,
          author: user.firebaseUserState.email,
        }),
      });

      if (!response.ok) {
        showToast('Failed to transfer lead', 'warning');
      } else {
        showToast('Lead transferred successfully to Readymade', 'success');
        setShowLeadTransferSection(false);
        onTransferSuccess();
      }
    } catch (error) {
      showToast('Error transferring lead', 'error');
      console.error('Error transferring lead:', error);
    }
  };

  const getToastIcon = (type: Toast['type']) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'error':
      default:
        return <AlertCircle className="w-5 h-5 text-red-500" />;
    }
  };

  const getToastStyles = (type: Toast['type']) => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'error':
      default:
        return 'bg-red-50 border-red-200 text-red-800';
    }
  };

  if (!showLeadTransferSection) {
    return null;
  }

  return (
    <div className="mx-4 mt-6 bg-white rounded-2xl shadow-xl border border-gray-100 relative">
      {/* Toast Container */}
      <div className="fixed top-2 left-2 right-2 z-50 space-y-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center p-3 rounded-lg border shadow-lg mx-auto max-w-xs transform transition-all duration-300 ease-in-out pointer-events-auto ${getToastStyles(
              toast.type
            )}`}
            style={{
              animation: 'slideInDown 0.3s ease-out',
            }}
          >
            {getToastIcon(toast.type)}
            <span className="ml-2 text-sm font-medium flex-1">
              {toast.message}
            </span>
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-2 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-4 border-b border-indigo-100">
        <h2 className="text-lg font-bold text-gray-900 flex items-center">
          <Target className="w-5 h-5 mr-2 text-indigo-600" />
          Lead Transfer
        </h2>
      </div>

      <div className="p-6">
        {/* Toggle Buttons */}
        <div className="flex gap-4 mb-6">
          <button
            type="button"
            onClick={() => setSelectedCategory('Saree')}
            className={`flex-1 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
              selectedCategory === 'Saree'
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Shirt className="w-5 h-5" />
              Saree
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSelectedCategory('Readymade')}
            className={`flex-1 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
              selectedCategory === 'Readymade'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Shirt className="w-5 h-5" />
              Readymade
            </div>
          </button>
        </div>

        {/* Content Area */}
        {selectedCategory && (
          <div className="space-y-6">
            {/* Form Layout Based on Selection */}
            {selectedCategory === 'Saree' ? (
              <div className="bg-gray-50 rounded-xl p-3">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-blue-500 mb-1">
                      Notes: <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className={`w-full p-2 border rounded-md text-sm ${
                        !notes.trim() && notes !== ''
                          ? 'border-red-300 focus:border-red-500'
                          : 'border-purple-200 focus:border-purple-500'
                      }`}
                      rows={4}
                      placeholder="Enter notes..."
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <div className="mt-6 text-center">
                  <button
                    type="button"
                    onClick={handleLeadTransferSaree}
                    className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-8 py-3 rounded-full font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    Submit
                  </button>
                </div>
              </div>
            ) : (
              // Readymade Layout
              <div className="bg-gray-50 rounded-xl p-3">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-teal-700 mb-1">
                      Notes: <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className={`w-full p-2 border rounded-md text-sm ${
                        !notes.trim() && notes !== ''
                          ? 'border-red-300 focus:border-red-500'
                          : 'border-teal-200 focus:border-teal-500'
                      }`}
                      rows={4}
                      placeholder="Enter notes..."
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={handleLeadTransferReadymade}
                      className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-8 py-3 rounded-full font-semibold hover:from-emerald-600 hover:to-teal-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                      Submit
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Placeholder when no category selected */}
        {!selectedCategory && (
          <div className="text-center py-4">
            <p className="text-gray-500 text-m">
              Select a category to transfer lead
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeadTransferComponent;
