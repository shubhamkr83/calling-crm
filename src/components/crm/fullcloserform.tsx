/* eslint-disable @next/next/no-img-element */
'use client';

import { getUserEnquiries } from '@/services/user_v2';
import { UserContext } from '@/state';
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle,
  ChevronDown,
  Eye,
  FileText,
  History,
  MapPin,
  MessageCircle,
  Phone,
  PhoneOff,
  Save,
  Target,
  User,
  X,
  Package,
  MessageSquare,
  ShoppingCart,
  Users,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import CartPopupComponent from '../misc/cart';
import EnquiryPopupComponent from '../misc/enquiry';
import OrderDetailsPopupComponent from '../misc/orderdetails';
import { ClosureReasons } from '../misc/closurereasons';
import { Opportunity } from '@/lib/types/common';

interface FullCloserFormProps {
  opportunity: Opportunity;
  onSaveAndNext: () => void;
}

interface Toast {
  id: number;
  message: string;
  type: 'error' | 'success' | 'warning' | 'info';
}

const FullCloserForm: React.FC<FullCloserFormProps> = ({
  opportunity,
  onSaveAndNext = () => console.log('Save and next clicked'),
}) => {
  const [showProfilePopup, setShowProfilePopup] = useState(false);
  const [showEnquiryPopup, setShowEnquiryPopup] = useState(false);
  const [showOrderDetailsPopup, setshowOrderDetailsPopup] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [cart, setCart] = useState<any | null>(null);
  const [userEnquiries, setUserEnquiries] = useState<any[]>([]);
  const [orderDetails, setOrderDetails] = useState<any[]>([]);
  // const [errors] = useState<any | null>(null);
  const [nextFollowUpDateTime, setNextFollowUpDateTime] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [fullClosureReason, setFullClosureReason] = useState<string>('');
  const [callDateTimes, setCallDateTimes] = useState<any[]>([]);
  const [error, setError] = useState<any | null>(null);
  const [productPreferenceOptions, setProductPreferenceOptions] = useState<
    any[]
  >([]);
  const user = UserContext();

  const [isBuyerProfileOpen, setIsBuyerProfileOpen] = useState(false);

  console.log('opportunity in full form', opportunity);

  // Calculate today's date and 5 days from today
  const today = new Date();
  const maxDate = new Date();
  maxDate.setDate(today.getDate() + 60);

  const fetchCallDetails = async (phone_number: string) => {
    try {
      const response = await fetch(
        `/api/buyercalldetails?phone=${phone_number}`
      );
      if (!response.ok) {
        throw new Error('Failed to fetch call details');
      }
      const data = await response.json();
      setCallDateTimes(data.data.date_times);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCallClick = async () => {
    try {
      const response = await fetch('/api/buyercalldetails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          opportunity_id: opportunity.opportunity_id,
          activity_on: opportunity.phone_number,
          type: 'Connected call',
          author: user.firebaseUserState.email,
          date_time: new Date().toISOString(),
          note: opportunity.notes || 'Call initiated from CRM',
        }),
      });

      if (!response.ok) {
        showToast('Failed to log call activity', 'warning');
      } else {
        showToast('Call activity logged successfully', 'success');
        // Refresh call details after successful logging
        await fetchCallDetails(opportunity.phone_number);
      }
    } catch (error) {
      showToast('Error logging call activity', 'error');
      console.error('Error logging call activity:', error);
    }
  };

  const handleWhatsAppClick = async () => {
    try {
      const response = await fetch('/api/buyercalldetails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          opportunity_id: opportunity.opportunity_id,
          activity_on: opportunity.phone_number,
          type: 'WhatsApp',
          author: user.firebaseUserState.email,
          date_time: new Date().toISOString(),
          note: opportunity.notes || 'WhatsApp initiated from CRM',
        }),
      });

      if (!response.ok) {
        showToast('Failed to log call activity', 'warning');
      } else {
        showToast('Call activity logged successfully', 'success');
        // Refresh call details after successful logging
        await fetchCallDetails(opportunity.phone_number);
      }
    } catch (error) {
      showToast('Error logging call activity', 'error');
      console.error('Error logging call activity:', error);
    }
  };

  const handleCloseLeadClick = async () => {
    setIsLoading(true);
    if (!fullClosureReason || fullClosureReason === '') {
      showToast(
        "Please select 'reason for lead drop' before closing lead",
        'error'
      );
      setIsLoading(false);
      return;
    }
    // if (!notes || notes === '') {
    //   showToast(
    //     "Please enter 'reason for lead drop' to close lead",
    //     'error'
    //   );
    //   setIsLoading(false);
    //   return;
    // }

    try {
      const response = await fetch('/api/opportunities/final', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'close',
          opportunity_id: opportunity.opportunity_id,
          notes: notes,
          full_closure_reason: fullClosureReason,
          // next_follow_up: "",
        }),
      });
      console.log(response);
      if (response.ok && response.status === 201) {
        showToast('Lead closed successfully', 'success');
        setTimeout(() => {
          onSaveAndNext();
        }, 500);
      }
    } catch (error) {
      showToast('Error closing lead', 'error');
      console.error('Error closing lead:', error);
    } finally {
      setTimeout(() => {
        // unnecessary code
        setIsLoading(false);
      }, 5000);
    }
  };

  const handleExtendLeadClick = async () => {
    setIsLoading(true);
    try {
      if (!nextFollowUpDateTime || nextFollowUpDateTime === '') {
        showToast(
          'Please select next follow-up date and time before extending lead',
          'error'
        );
        setIsLoading(false);
        return;
      }
    } catch (error) {
      console.error('Error checking date and time:', error);
    }
    try {
      const response = await fetch('/api/opportunities/final', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          opportunity_id: opportunity.opportunity_id,
          notes: notes || '',
          // next_follow_up: nextFollowUpDateTime,
          action: 'extend',
        }),
      });
      if (response.ok && response.status === 201) {
        console.log(response);
        showToast('Lead extended successfully', 'success');
        setTimeout(() => {
          onSaveAndNext();
        }, 500);
      }
    } catch (error) {
      showToast('Error extending lead', 'error');
      console.error('Error extending lead:', error);
    } finally {
      setTimeout(() => {
        // unnecessary code
        setIsLoading(false);
      }, 5000);
    }
  };

  // Format dates to YYYY-MM-DD for the date input
  const minDateStr = today.toISOString().split('T')[0];
  const maxDateStr = maxDate.toISOString().split('T')[0];

  // Toast functions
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

  // Call history data
  // const [callHistory, setCallHistory] = useState([
  //   { timestamp: "2025-06-09 10:26:34.000 -0700", notes: "" },
  //   { timestamp: "2025-06-09 10:28:38.000 -0700", notes: "" },
  //   { timestamp: "2025-06-09 10:30:49.000 -0700", notes: "" },
  // ]);

  const formatDateTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const displayPhone = opportunity.phone_number;
  const whatsappLink = `https://wa.me/${opportunity.phone_number.replace(
    '+',
    ''
  )}`;
  const callLink = `tel:${opportunity.phone_number}`;

  const maskPhoneNumber = (phoneNumber: string) => {
    if (phoneNumber.length < 4) return phoneNumber;

    if (phoneNumber.startsWith('+')) {
      if (phoneNumber.length >= 8) {
        const start = phoneNumber.substring(0, 5);
        const end = phoneNumber.substring(phoneNumber.length - 3);
        const maskLength = phoneNumber.length - 8;
        return start + '*'.repeat(maskLength) + end;
      }
    } else {
      if (phoneNumber.length >= 6) {
        const start = phoneNumber.substring(0, 4);
        const end = phoneNumber.substring(phoneNumber.length - 3);
        const maskLength = phoneNumber.length - 7;
        return start + '*'.repeat(maskLength) + end;
      }
    }

    return phoneNumber;
  };

  console.log('opportunity in mini form', opportunity);

  const getToastIcon = (type: Toast['type']) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'info':
        return <AlertCircle className="w-5 h-5 text-blue-500" />;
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
      case 'info':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'error':
      default:
        return 'bg-red-50 border-red-200 text-red-800';
    }
  };

  const isValidObjectId = (id: string) => {
    // ObjectId is 24 characters long, containing only hexadecimal characters
    const objectIdRegex = /^[0-9a-fA-F]{24}$/;
    return typeof id === 'string' && objectIdRegex.test(id);
  };

  useEffect(() => {
    const fetchOpportunities = async (cart_id: string) => {
      try {
        const response = await fetch(
          `https://api.navofashion.in/v1/transaction/intent/fetch/bi/${cart_id}`
        );
        const data = await response.json();
        setCart(data.data);
      } catch (error) {
        console.error('Error fetching cart:', error);
      }
    };
    const getEnquiries = async (id: string) => {
      const enqFromDb = await getUserEnquiries(id);
      const filteredEnq = enqFromDb.filter(
        (enq: any) =>
          ['buy_intent', 'enquiry_chat', 'whatsapp_notification'].indexOf(
            enq.path
          ) == -1
      );
      setUserEnquiries(filteredEnq);
    };
    if (
      opportunity.context_transfer_link &&
      isValidObjectId(opportunity.context_transfer_link)
    ) {
      fetchOpportunities(opportunity.context_transfer_link);
    }
    if (opportunity.user_id) {
      getEnquiries(opportunity.user_id);
    }

    // Initialize notes field with opportunity notes
    if (opportunity.notes) {
      setNotes(opportunity.notes);
    }

    const getOrderDetails = async (phoneNumber: string) => {
      try {
        const response = await fetch(`/api/orderdetails?number=${phoneNumber}`);
        if (response.ok) {
          const data = await response.json();
          setOrderDetails(data.data.orders_details || []);
        } else {
          setOrderDetails([]);
        }
      } catch (error) {
        console.error('Error fetching order details:', error);
        setOrderDetails([]);
      }
    };
    // Fetch order details using phone number
    if (opportunity.phone_number) {
      getOrderDetails(opportunity.phone_number);
    }

    // Fetch product preferences from API
    const fetchProductPreferences = async () => {
      try {
        const response = await fetch('/api/productpreference');
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
          // Map API response to Select options format
          setProductPreferenceOptions(
            result.data.map((item: any) => ({
              value: item.name,
              label: item.name,
            }))
          );
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        // Optionally handle error
        // setProductPreferenceOptions([]);
      }
    };
    fetchProductPreferences();

    fetchCallDetails(opportunity.phone_number);
  }, [opportunity]);

  return (
    <div className="max-w-sm py-0.5 mx-auto bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 min-h-screen relative">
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

      {/* Lead Information Card */}
      <div className="mx-4 mt-6 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-6 border-b border-emerald-100">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center mb-2">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mr-4 shadow-lg">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {opportunity.name || 'Guest User'}
                  </h2>
                  <div className="inline-flex items-center px-3 py-1 my-2 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    {opportunity.istransactingbuyer === true ? 'Repeat' : 'New'}
                  </div>
                  <div className="inline-flex items-center px-3 py-1 mx-2 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    Source: {opportunity.source}
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center text-gray-600">
                  <Phone className="w-4 h-4 mr-2 text-blue-500" />
                  <span className="font-mono">
                    {maskPhoneNumber(displayPhone)}
                  </span>
                </div>
                <div className="flex items-center text-gray-600">
                  <MapPin className="w-4 h-4 mr-2 text-red-500" />
                  <span>{opportunity.location}</span>
                </div>
                {opportunity.istransactingbuyer === true && (
                  <div className="inline-flex items-center px-3 py-1 mx-3 rounded-full text-xs font-semibold text-emerald-800">
                    Last Transaction:
                    {formatDateTime(
                      opportunity?.last_transaction_date as string
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-6 bg-gray-50">
          <div className="grid grid-cols-2 gap-4">
            <a
              href={callLink}
              onClick={handleCallClick}
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-4 px-4 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center"
            >
              <Phone className="w-5 h-5 mr-2" />
              Call
            </a>
            <a
              href={whatsappLink}
              onClick={handleWhatsAppClick}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-4 px-4 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center"
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Buyer Profile Section */}
      <div className="mx-4 mt-6 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 px-6 py-4 border-b border-purple-100 hover:from-indigo-100 hover:via-purple-100 hover:to-pink-100">
          <button
            onClick={() => setIsBuyerProfileOpen(!isBuyerProfileOpen)}
            className="w-full flex items-center justify-between text-left hover:bg-gradient-to-r  rounded-lg p-2 -m-2 transition-all duration-300"
          >
            <h2 className="text-lg font-bold text-gray-900 flex items-center">
              <Users className="w-5 h-5 mr-2 text-indigo-600" />
              Buyer Profile
            </h2>
            <ChevronDown
              className={`w-5 h-5 text-indigo-600 transition-transform duration-300 ${isBuyerProfileOpen ? 'rotate-180' : ''
                }`}
            />
          </button>
        </div>

        {/* Collapsible Content */}
        <div
          className={`transition-all duration-300 ease-in-out overflow-hidden ${isBuyerProfileOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
            }`}
        >
          <div className="p-6 bg-indigo-50">
            <div className="grid grid-cols-1 gap-4">
              {/* Cart Items Card */}
              <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div className="flex items-center flex-1">
                    <div className="p-3 bg-blue-50 rounded-lg flex-shrink-0">
                      <ShoppingCart className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="ml-4 flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 text-base">
                        Cart Items
                      </h3>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => setShowProfilePopup(true)}
                      className={`${opportunity.context_transfer_link &&
                        isValidObjectId(opportunity.context_transfer_link)
                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl'
                        : 'bg-gradient-to-r from-gray-400 to-gray-500 cursor-not-allowed'
                        } text-white font-semibold py-2 px-4 rounded-md transition-all duration-300 transform hover:scale-105 flex items-center`}
                      disabled={
                        !(
                          opportunity.context_transfer_link &&
                          isValidObjectId(opportunity.context_transfer_link)
                        )
                      }
                    >
                      View
                    </button>
                  </div>
                </div>
              </div>

              {/* Enquiries Card */}
              <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div className="flex items-center flex-1">
                    <div className="p-3 bg-purple-50 rounded-lg flex-shrink-0">
                      <MessageSquare className="w-5 h-5 text-purple-600" />
                    </div>
                    <div className="ml-4 flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 text-base">
                        Enquiries
                      </h3>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => setShowEnquiryPopup(true)}
                      className={`${userEnquiries && userEnquiries.length > 0
                        ? 'bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-lg hover:shadow-xl'
                        : 'bg-gradient-to-r from-gray-400 to-gray-500 cursor-not-allowed'
                        } text-white font-semibold py-2 px-4 rounded-md transition-all duration-300 transform hover:scale-105 flex items-center`}
                      disabled={!(userEnquiries && userEnquiries.length > 0)}
                    >
                      View
                    </button>
                  </div>
                </div>
              </div>

              {/* Order Details Card */}
              <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div className="flex items-center flex-1">
                    <div className="p-3 bg-green-50 rounded-lg flex-shrink-0">
                      <Package className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="ml-4 flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 text-base">
                        Order Details
                      </h3>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => setshowOrderDetailsPopup(true)}
                      className={`${orderDetails && orderDetails.length > 0
                        ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-lg hover:shadow-xl'
                        : 'bg-gradient-to-r from-gray-400 to-gray-500 cursor-not-allowed'
                        } text-white font-semibold py-2 px-4 rounded-md transition-all duration-300 transform hover:scale-105 flex items-center`}
                      disabled={!(orderDetails && orderDetails.length > 0)}
                    >
                      View
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Section */}
      <div className="mx-4 mt-6 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-4 border-b border-indigo-100">
          <h2 className="text-xl font-bold text-gray-900 flex items-center">
            <FileText className="w-5 h-5 mr-2 text-indigo-600" />
            Full Closure Form
          </h2>
        </div>

        <div className="p-6 space-y-6">
          {/* Retailer Status */}
          <div className="space-y-3">
            <label className="flex items-center text-sm font-semibold text-gray-700">
              <Building2 className="w-4 h-4 mr-2 text-purple-500" />
              Is-Retailer
            </label>
          </div>

          {/* Intensity of Connect */}
          <div className="space-y-2">
            <label className="flex items-center text-sm font-semibold text-gray-700">
              <Target className="w-4 h-4 mr-2 text-orange-500" />
              Intensity of Connect{' '}
            </label>
            <div className="w-full px-4 py-4 border-2 rounded-xl appearance-none text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 shadow-sm hover:border-gray-300 opacity-70 cursor-not-allowed bg-gray-100">
              {opportunity.status}
            </div>
          </div>
          {/* Location */}
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                <MapPin className="w-6 h-4 mr-2 text-red-500" />
                Location
              </label>
              <div className="w-full px-4 py-4 border-2 rounded-xl appearance-none text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 shadow-sm hover:border-gray-300 opacity-70 cursor-not-allowed bg-gray-100">
                {opportunity.location || '--'}
              </div>
            </div>
          </div>

          {/* Product Preference */}
          <div>
            <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
              <Target className="w-4 h-4 mr-2 text-indigo-500" />
              Product Preference
            </label>
            <div className="w-full px-4 py-4 border-2 rounded-xl appearance-none text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 shadow-sm hover:border-gray-300 opacity-70 cursor-not-allowed bg-gray-100">
              {opportunity.preferred_product || '--'}
            </div>
          </div>

          {/* Call History */}
          <div className="space-y-3">
            <label className="flex items-center text-sm font-semibold text-gray-700">
              <History className="w-4 h-4 mr-2 text-green-500" />
              Call History
            </label>

            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 max-h-48 overflow-y-auto">
              {callDateTimes && callDateTimes.length > 0 ? (
                <ul className="space-y-3">
                  {callDateTimes.map((dateTime, index) => (
                    <li key={index} className="flex items-start">
                      <span className="inline-block w-2 h-2 mt-2 mr-2 bg-green-500 rounded-full flex-shrink-0"></span>
                      <div>
                        <p className="text-sm font-medium text-gray-700">
                          {formatDateTime(dateTime)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500 text-center py-2">
                  No call history available
                </p>
              )}
            </div>
          </div>

          {/* Reason For Closure of Lead */}
          <div className="space-y-2">
            <label className="flex items-center text-sm font-semibold text-gray-700">
              <Target className="w-4 h-4 mr-2 text-orange-500" />
              Reason For Lead Drop
            </label>

            <div className="relative">
              <select
                className={`w-full px-4 py-4 border-2 rounded-xl appearance-none bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 shadow-sm hover:border-gray-300`}
                onChange={(e) => setFullClosureReason(e.target.value)}
              >
                <ClosureReasons
                  // filterOut={[
                  //   'Full Closure Required',
                  //   'Call not connected / call back later',
                  // ]}
                  defaultValue={fullClosureReason}
                />
              </select>
              <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Next Follow-up */}
          <div>
            <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
              <Calendar className="w-4 h-4 mr-2 text-blue-500" />
              Next Follow-up
            </label>

            <input
              type="datetime-local"
              min={minDateStr ? `${minDateStr}T00:00` : undefined}
              max={maxDateStr ? `${maxDateStr}T23:59` : undefined}
              // disabled={retailerStatus}
              disabled={true}
              className={`w-full px-4 py-4 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 shadow-sm hover:border-gray-300 cursor-not-allowed bg-gray-100 ${error?.next_follow_up ? 'border-red-300' : 'border-gray-200'
                }`}
              value={nextFollowUpDateTime}
              onChange={(e) => setNextFollowUpDateTime(e.target.value)}
            />

            {error?.next_follow_up && (
              <p className="text-red-500 text-sm mt-1">
                {error?.next_follow_up.message}
              </p>
            )}
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 max-h-48 overflow-y-auto">
              {opportunity.next_followup &&
                opportunity.next_followup.length > 0 ? (
                <ul className="space-y-3">
                  <li className="flex items-start">
                    <span className="inline-block w-2 h-2 mt-2 mr-2 bg-green-500 rounded-full flex-shrink-0"></span>
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        {formatDateTime(opportunity.next_followup)}
                      </p>
                    </div>
                  </li>
                </ul>
              ) : (
                <p className="text-sm text-gray-500 text-center py-2">
                  No follow Up history available
                </p>
              )}
            </div>
          </div>
          {/* Additional Notes */}
          <div>
            <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
              <FileText className="w-4 h-4 mr-2 text-purple-500" />
              Additional Notes
            </label>

            <textarea
              placeholder="Enter additional notes..."
              className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 shadow-sm hover:border-gray-300"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mx-4 mt-6 mb-6 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden sticky bottom-0">
        <div className="p-6 space-y-4">
          {/* <button
            type="button"
            onClick={() => handleExtendLeadClick()}
            disabled={isLoading}
            className={`w-full bg-gradient-to-r from-emerald-500 via-green-600 to-teal-600 hover:from-emerald-600 hover:via-green-700 hover:to-teal-700 text-white font-bold py-3.5 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center ${isLoading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5 mr-3" />
                Extend Opportunity
              </>
            )}
          </button> */}

          <button
            type="button"
            onClick={() => handleCloseLeadClick()}
            disabled={isLoading}
            className={`w-full bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-semibold py-3.5 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center ${isLoading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                Saving...
              </>
            ) : (
              <>
                <PhoneOff className="w-5 h-5 mr-3" />
                Close Lead
              </>
            )}
          </button>
        </div>
      </div>

      {/* Profile Popup */}
      {showProfilePopup && (
        <CartPopupComponent
          cart={cart}
          setShowProfilePopup={setShowProfilePopup}
        ></CartPopupComponent>
      )}

      {/* Profile Popup */}
      {showEnquiryPopup && (
        <EnquiryPopupComponent
          userEnquiries={userEnquiries}
          setShowEnquiryPopup={setShowEnquiryPopup}
        ></EnquiryPopupComponent>
      )}

      {/* Orders Details Popup */}
      {showOrderDetailsPopup && (
        <OrderDetailsPopupComponent
          orders={orderDetails}
          setshowOrderDetailsPopup={setshowOrderDetailsPopup}
        ></OrderDetailsPopupComponent>
      )}

      {/* CSS for toast animation */}
      <style jsx>{`
        @keyframes slideInDown {
          from {
            transform: translateY(-100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default FullCloserForm;
