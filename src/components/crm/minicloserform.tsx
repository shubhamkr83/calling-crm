/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  ChevronDown,
  MapPin,
  Calendar,
  Phone,
  CheckCircle,
  MessageCircle,
  User,
  Building2,
  Target,
  History,
  FileText,
  Save,
  PhoneOff,
  X,
  Eye,
  AlertCircle,
  Package,
  MessageSquare,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { UserContext } from '@/state';

import { getUserEnquiries } from '@/services/user_v2';
import { StatusOptions } from '../misc/statusoptions';
import CartPopupComponent from '../misc/cart';
import EnquiryPopupComponent from '../misc/enquiry';
import OrderDetailsPopupComponent from '../misc/orderdetails';
import { Opportunity } from '@/lib/types/common';
import LocationSelect from '../misc/locationselect';
import ProductSelect from '../misc/productselect';
import LeadTransferComponent from '../misc/leadtransfer';
import { useRouter } from 'next/navigation';

// Base schema that doesn't enforce mandatory fields
const miniCloserSchema = z.object({
  phone_number: z.string(),
  retailer_status: z.boolean().optional(),
  intensity_connect: z.string().optional(),
  name: z.string().optional(),
  location: z.string().optional(),
  next_follow_up: z.string().optional(),
  additional_notes: z.string().optional(),
  assigned_to: z.string().default(''),
  preferred_product: z
    .array(z.object({ value: z.string(), label: z.string() }))
    .optional(),
});

// Create a dynamic schema based on status for validation
const createMiniCloserSchema = (status?: string) => {
  const baseSchema = z.object({
    phone_number: z.string(),
    retailer_status: z.boolean().optional(),
    intensity_connect: z.string().optional(),
    additional_notes: z.string().optional(),
    assigned_to: z.string().default(''),
  });

  const trimmedStatus = status?.trim();
  const requiresMandatoryFields =
    trimmedStatus !== 'Not Interested' &&
    trimmedStatus !== 'New' &&
    trimmedStatus !== 'Call not connected / call back later';

  if (requiresMandatoryFields) {
    return baseSchema.extend({
      name: z.string().min(1, 'Name is required for this status'),
      location: z.string().min(1, 'Location is required for this status'),
      // next_follow_up: z
      //   .string()
      //   .min(1, 'Follow-up date is required for this status'),
      preferred_product: z
        .array(z.object({ value: z.string(), label: z.string() }))
        .min(1, 'Prefered Product is required for this status'),
    });
  } else {
    return baseSchema.extend({
      name: z.string().optional(),
      location: z.string().optional(),
      // next_follow_up: z.string().optional(),
    });
  }
};

type MiniCloserFormData = z.infer<typeof miniCloserSchema>;

interface MiniCloserFormProps {
  opportunity: Opportunity;
  onSaveAndNext: () => void;
  pageContext?: 'calldetails' | 'minicloserslist';
}

interface Toast {
  id: number;
  message: string;
  type: 'error' | 'success' | 'warning' | 'info';
}
interface UserData {
  email: string;
  name: string;
}

const MiniCloserForm: React.FC<MiniCloserFormProps> = ({
  opportunity,
  onSaveAndNext = () => console.log('Save and next clicked'),
  pageContext = 'minicloserslist',
}) => {
  const router = useRouter();
  const [showProfilePopup, setShowProfilePopup] = useState(false);
  const [showEnquiryPopup, setShowEnquiryPopup] = useState(false);
  const [showOrderDetailsPopup, setshowOrderDetailsPopup] = useState(false);
  const [userEnquiries, setUserEnquiries] = useState<any[]>([]);
  const [orderDetails, setOrderDetails] = useState<any[]>([]);
  const [callDateTimes, setCallDateTimes] = useState<any[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [cart, setCart] = useState<any | null>(null);
  const [, setError] = useState<string | null>(null);
  const [nextFollowUpDateTime, setNextFollowUpDateTime] = useState<string>('');
  const [showMiniCloserForm, setShowMiniCloserForm] = useState(
    pageContext === 'minicloserslist'
  );

  const [showLeadTransferSection, setShowLeadTransferSection] = useState(true);
  const [showCallStatusSection, setShowCallStatusSection] = useState(
    pageContext === 'minicloserslist'
  );
  const [callStatusSelection, setCallStatusSelection] = useState<
    null | 'connected' | 'notconnect'
  >(null);
  const user = UserContext();
  const [isBuyerProfileOpen, setIsBuyerProfileOpen] = useState(false);
  const [profileData, setProfileData] = useState<Partial<UserData>>({});

  const defaultRetailerStatus =
    opportunity.type_of_retailer === 'Retailer'
      ? true
      : opportunity.type_of_retailer === 'Single Piece'
        ? false
        : undefined;

  // Initialize React Hook Form
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    clearErrors,
    // trigger,
  } = useForm<MiniCloserFormData>({
    resolver: zodResolver(miniCloserSchema),
    mode: 'onChange',
    defaultValues: {
      phone_number: opportunity?.phone_number || '',
      retailer_status: defaultRetailerStatus,
      intensity_connect: opportunity?.status || '',
      name: opportunity?.name || 'Guest User',
      location: opportunity?.location || '',
      next_follow_up: '',
      additional_notes: opportunity?.notes || '',
      preferred_product: opportunity?.preferred_product
        ? typeof opportunity.preferred_product === 'string'
          ? opportunity.preferred_product
            .split(',')
            .filter((p) => p.trim())
            .map((product: string) => ({
              value: product.trim(),
              label: product.trim(),
            }))
          : Array.isArray(opportunity.preferred_product)
            ? opportunity.preferred_product.map((product: string) => ({
              value: product,
              label: product,
            }))
            : []
        : [],
    },
  });

  // Watch retailer_status and intensity_connect to conditionally disable fields and show mandatory indicators
  const retailerStatus = watch('retailer_status');
  const intensityConnect = watch('intensity_connect');

  // Check if current status requires mandatory fields
  const trimmedStatus = intensityConnect?.trim();
  const requiresMandatoryFields =
    trimmedStatus !== 'Not Interested' &&
    trimmedStatus !== 'New' &&
    trimmedStatus !== 'Call not connected / call back later';

  // Debug logging to verify the status values
  // console.log('Current intensityConnect value:', `"${intensityConnect}"`);
  // console.log('Trimmed status:', `"${trimmedStatus}"`);
  // console.log('requiresMandatoryFields:', requiresMandatoryFields);
  // console.log('retailerStatus:', retailerStatus);

  useEffect(() => {
    setValue('name', opportunity.name);
    setValue('location', opportunity.location || '');
    setValue('additional_notes', opportunity.notes || '');
    setValue(
      'preferred_product',
      opportunity?.preferred_product
        ? typeof opportunity.preferred_product === 'string'
          ? opportunity.preferred_product
            .split(',')
            .filter((p) => p.trim())
            .map((product: string) => ({
              value: product.trim(),
              label: product.trim(),
            }))
          : Array.isArray(opportunity.preferred_product)
            ? opportunity.preferred_product.map((product: string) => ({
              value: product,
              label: product,
            }))
            : []
        : []
    );
    setValue('next_follow_up', '');

    // Set default call status selection when coming from minicloserslist
    if (pageContext === 'minicloserslist') {
      const currentStatus = opportunity?.status?.trim();
      if (currentStatus === 'Call not connected / call back later') {
        setCallStatusSelection('notconnect');
      } else {
        setCallStatusSelection('connected');
      }
    }
  }, [opportunity, setValue, pageContext]);

  // Calculate today's date and dynamic max date for follow-up
  const today = new Date();
  const maxDate = new Date();
  // Determine max date based on status
  if (
    trimmedStatus === 'Payment Done on App' ||
    trimmedStatus === 'Order placed'
  ) {
    maxDate.setDate(today.getDate() + 30);
  } else {
    maxDate.setDate(today.getDate() + 5);
  }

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
    if (!phoneNumber) return '';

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

  // Form submission handler
  const onSubmit = async (data: MiniCloserFormData) => {
    setIsLoading(true);

    // Debug logging
    console.log('Form submission data:', {
      retailer_status: data.retailer_status,
      intensity_connect: data.intensity_connect,
      intensity_connect_trimmed: data.intensity_connect?.trim(),
    });

    // Check if Is-Retailer is blank/undefined
    if (
      data.retailer_status === undefined &&
      data.intensity_connect?.trim() !== 'Call not connected / call back later'
    ) {
      showToast('Please select Is-Retailer "Yes" or "No".', 'error');
      setIsLoading(false);
      return;
    }

    // Check if Is-Retailer is blank/undefined and Status is "New"
    if (
      data.retailer_status === undefined &&
      data.intensity_connect?.trim() === 'New'
    ) {
      showToast('"Is-Retailer" should not be blank.', 'error');
      showToast(
        'Status cannot be "New". Please select Status other than "New".',
        'error'
      );
      setIsLoading(false);
      return;
    }

    // If Is-Retailer is selected as "Yes" (true), status should not be "New"
    if (
      data.retailer_status === true &&
      data.intensity_connect?.trim() === 'New'
    ) {
      showToast(
        'Status cannot be "New". Please select Status other than "New".',
        'error'
      );
      setIsLoading(false);
      return;
    }

    // If Is-Retailer is selected as "Yes" (true), status is "Call not connected / call back later"
    if (
      callStatusSelection === 'connected' &&
      data.retailer_status === true &&
      data.intensity_connect?.trim() === 'Call not connected / call back later'
    ) {
      showToast(
        'Please change the status. You can not choose status"Call not connected" when you select on "Call Connected" Button.',
        'error'
      );
      setIsLoading(false);
      return;
    }

    // If Is-Retailer is selected as "No" (false), status should not be "Not Interested"
    if (
      data.retailer_status === false &&
      data.intensity_connect?.trim() !== 'Not Interested' &&
      data.intensity_connect?.trim() !== 'New' &&
      data.intensity_connect?.trim() !== 'Call not connected / call back later'
    ) {
      showToast(
        'Please select status "Not Interested" for Single Piece buyer.',
        'error'
      );
      setIsLoading(false);
      return;
    }

    // If Is-Retailer is selected as "No" (false), status is "Not Interested then Lead was dropped"
    if (
      data.retailer_status === false &&
      data.intensity_connect?.trim() === 'Not Interested'
    ) {
      showToast('This Lead was dropped successfully', 'success');
    }

    // Create validation data that includes the actual datetime value
    const validationData = {
      ...data,
      next_follow_up: nextFollowUpDateTime?.trim() || data.next_follow_up,
    };

    // Validate with dynamic schema based on current status
    const currentSchema = createMiniCloserSchema(data.intensity_connect);
    const validationResult = currentSchema.safeParse(validationData);

    if (!validationResult.success) {
      validationResult.error.errors.forEach((error) => {
        showToast(error.message, 'error');
      });
      setIsLoading(false);
      return;
    }

    try {
      // Use the datetime value from the datetime-local input
      const nextFollowUpDate = nextFollowUpDateTime?.trim()
        ? new Date(nextFollowUpDateTime.trim())
        : null;

      // Prepare payload
      const payload = {
        opportunity_id: opportunity.opportunity_id,
        phone_number: data.phone_number,
        intensity_connect: data.intensity_connect,
        retailer_status:
          data.retailer_status === undefined
            ? undefined
            : data.retailer_status
              ? 'Retailer'
              : 'Single Piece',
        name: data.name?.trim(),
        ...(data.location?.trim() && { location: data.location.trim() }),
        preferred_product:
          data.preferred_product?.map(
            (item: { value: string }) => item.value
          ) || [],
        ...(nextFollowUpDate && {
          next_follow_up: nextFollowUpDate,
        }),
        ...(data.additional_notes?.trim() && {
          additional_notes: data.additional_notes.trim(),
        }),
        assigned_to: user.firebaseUserState.email,
      };

      // Make API call
      const response = await fetch('/api/opportunities', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        if (result.details && Array.isArray(result.details)) {
          result.details.forEach((error: string) => {
            showToast(error, 'error');
          });
        } else {
          showToast(result.error || 'Failed to save data', 'error');
        }
        return;
      }

      showToast('Data saved successfully!', 'success');
      setTimeout(() => {
        if (pageContext === 'minicloserslist') {
          router.push('/crm/buyers/minicloserslist');
        } else {
          onSaveAndNext();
        }
      }, 1000);
    } catch (err) {
      console.error('API Error:', err);
      showToast(
        err instanceof Error ? err.message : 'Failed to save data',
        'error'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (watch('retailer_status') === false) {
      setValue('name', opportunity?.name || '');
      setValue('location', opportunity?.location || '');
      setValue('preferred_product', []);
      setValue('next_follow_up', '');
    } else {
      setValue('name', opportunity?.name || '');
      setValue('location', opportunity?.location || '');
      setValue(
        'preferred_product',
        opportunity?.preferred_product
          ? typeof opportunity.preferred_product === 'string'
            ? opportunity.preferred_product
              .split(',')
              .filter((p) => p.trim())
              .map((product: string) => ({
                value: product.trim(),
                label: product.trim(),
              }))
            : Array.isArray(opportunity.preferred_product)
              ? opportunity.preferred_product.map((product: string) => ({
                value: product,
                label: product,
              }))
              : []
          : []
      );
      setValue('additional_notes', opportunity?.notes || '');
      setValue('next_follow_up', opportunity?.next_followup || '');
    }
  }, [opportunity, setValue, watch]);

  // Clear errors when status changes (since validation rules change)
  useEffect(() => {
    clearErrors(['name', 'location', 'next_follow_up']);
  }, [intensityConnect, clearErrors]);

  const handleCallNotConnected = async () => {
    setIsLoading(true);

    try {
      // Prepare payload for "Call not connected" status
      const payload = {
        opportunity_id: opportunity.opportunity_id,
        phone_number: opportunity.phone_number,
        intensity_connect: 'Call not connected / call back later',
        retailer_status:
          opportunity.istransactingbuyer === true ||
            opportunity.type_of_retailer === 'Retailer'
            ? 'Retailer'
            : undefined,
        name: opportunity.name,
        location: opportunity.location || '',
        preferred_product: [],
        additional_notes: opportunity.notes || 'Call not connected',
        assigned_to: user.firebaseUserState.email,
      };

      // Make API call to update the opportunity
      const response = await fetch('/api/opportunities', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        showToast(result.error || 'Failed to update status', 'error');
        return;
      }

      showToast('Marked as Call Not Connected', 'success');

      // Redirect based on context
      setTimeout(() => {
        if (pageContext === 'minicloserslist') {
          router.push('/crm/buyers/minicloserslist');
        } else {
          onSaveAndNext();
        }
      }, 1000);
    } catch (error) {
      console.error('Error updating call status:', error);
      showToast('Failed to update call status', 'error');
    } finally {
      setIsLoading(false);
    }
  };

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
    // Show the Mini Closer Form when Call is clicked

    setIsBuyerProfileOpen(false);

    try {
      // Mark lead as processed immediately when call button is clicked
      // const markProcessedResponse = await fetch('/api/mark-lead-processed', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({
      //     opportunity_id: opportunity.opportunity_id,
      //     user_email: user.firebaseUserState.email,
      //   }),
      // });

      // if (!markProcessedResponse.ok) {
      //   console.warn('Failed to mark lead as processed');
      // }

      // Log call activity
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
        setShowCallStatusSection(true);
        // Refresh call details after successful logging
        await fetchCallDetails(opportunity.phone_number);
      }
    } catch (error) {
      showToast('Error logging call activity', 'error');
      console.error('Error logging call activity:', error);
    }
  };

  const handleWhatsAppClick = async () => {
    // Show the Mini Closer Form when WhatsApp is clicked

    setIsBuyerProfileOpen(false);

    try {
      // Mark lead as processed immediately when WhatsApp button is clicked
      // const markProcessedResponse = await fetch('/api/mark-lead-processed', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({
      //     opportunity_id: opportunity.opportunity_id,
      //     user_email: user.firebaseUserState.email,
      //   }),
      // });

      // if (!markProcessedResponse.ok) {
      //   console.warn('Failed to mark lead as processed');
      // }

      // Log WhatsApp activity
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
        setShowCallStatusSection(true);
        // Refresh call details after successful logging
        await fetchCallDetails(opportunity.phone_number);
      }
    } catch (error) {
      showToast('Error logging call activity', 'error');
      console.error('Error logging call activity:', error);
    }
  };

  const handleCallConnectedStatus = async () => {
    setShowMiniCloserForm(true);
    setCallStatusSelection('connected');
  };

  const handleCallNotConnectedStatus = async () => {
    setShowMiniCloserForm(true);
    setCallStatusSelection('notconnect');
  };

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

    // Hide Lead Transfer Section if Isreassigned is True
    if (opportunity.isreassigned) {
      setShowLeadTransferSection(false);
    } else {
      setShowLeadTransferSection(true);
    }

    fetchCallDetails(opportunity.phone_number);

    const fetchUserDetails = async () => {
      try {
        const response = await fetch(
          `/api/callerdetails?email=${opportunity.created_by}`
        );
        const result = await response.json();

        if (result.success && result.data && result.data.length > 0) {
          const userData: UserData = result.data[0];
          setProfileData({
            name: userData.name,
            email: userData.email,
          });
        } else {
          setError('No user data found');
        }
      } catch (err) {
        setError('Failed to fetch user details');
        console.error('Error fetching user details:', err);
      }
    };
    fetchUserDetails();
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
      <div className="mx-4 mt-6 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-visible">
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
                    {displayPhone ? maskPhoneNumber(displayPhone) : 'N/A'}
                  </span>
                </div>
                <div className="flex items-center text-gray-600">
                  <MapPin className="w-4 h-4 mr-2 text-red-500" />
                  <span>{opportunity?.location}</span>
                </div>

                {opportunity.source === 'Transfered Lead' && (
                  <div className="inline-flex items-center px-1 py-1 mx-1 rounded-full text-xs font-semibold text-gray-600">
                    Lead transferred by: {profileData.name}
                  </div>
                )}
                {opportunity.source === 'Manual' && (
                  <div className="inline-flex items-center px-1 py-1 mx-1 rounded-full text-xs font-semibold text-gray-600">
                    Lead created by: {profileData.name}
                  </div>
                )}

                {opportunity.istransactingbuyer === true && (
                  <div className="inline-flex items-center px-1 py-0 mx-1 rounded-full text-xs font-semibold text-gray-600">
                    Last Transaction :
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
        <div className="p-5 bg-gray-50">
          <div className="grid grid-cols-2 gap-4">
            <a
              href={callLink}
              onClick={handleCallClick}
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-3 px-3 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center"
            >
              <Phone className="w-5 h-5 mr-2" />
              Call
            </a>
            <a
              href={whatsappLink}
              onClick={handleWhatsAppClick}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3 px-3 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center"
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
      {/* Search Catalog Section */}
      <div className="mx-4 mt-6 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 px-6 py-4 border-b border-purple-100">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900 flex items-center">
                Search Catalog
              </h2>
            </div>
            <div>
              <button
                onClick={() => {
                  window.open(
                    'https://bomb.bizup.app/admin/catalog/catalogpdf',
                    '_blank'
                  );
                }}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-2 px-4 rounded-md transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center"
              >
                <Eye className="w-4 h-4 mr-2" />
                View
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* Call Status Section */}
      {showCallStatusSection && (
        <div className="mx-4 mt-6 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 px-6 py-4 border-b border-yellow-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900 flex items-center">
              Call Status
            </h2>
          </div>
          <div className="p-6 flex space-x-4 justify-center">
            <button
              type="button"
              onClick={handleCallConnectedStatus}
              // disabled={callStatusSelection === 'notconnect'}
              className={`px-7 py-3 rounded-xl text-sm font-semibold shadow-lg transition-all duration-300 transform hover:scale-105 hover:from-green-600 hover:to-emerald-700 
                ${callStatusSelection === 'connected' ? 'bg-gradient-to-r from-green-600 to-emerald-700 text-white' : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white'}
                ${callStatusSelection === 'notconnect' ? 'opacity-60' : ''}`}
            >
              Connected
            </button>
            <button
              type="button"
              onClick={handleCallNotConnectedStatus}
              // disabled={callStatusSelection === 'connected'}
              className={`px-7 py-3 rounded-xl text-sm font-semibold shadow-lg transition-all duration-300 transform hover:scale-105 hover:from-red-600 hover:to-rose-700 
                ${callStatusSelection === 'notconnect' ? 'bg-gradient-to-r from-red-600 to-rose-700 text-white' : 'bg-gradient-to-r from-red-500 to-rose-600 text-white'}
                ${callStatusSelection === 'connected' ? 'opacity-60' : ''}`}
            >
              Not Connect
            </button>
          </div>
        </div>
      )}
      {/* Form Section - Only show when showMiniCloserForm is true */}
      {showMiniCloserForm && (
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mx-4 mt-6 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-4 border-b border-indigo-100">
              <h2 className="text-xl font-bold text-gray-900 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-indigo-600" />
                Mini Closer Form
              </h2>
            </div>

            <div className="p-6 space-y-6">
              {/* Retailer Status */}
              <div className="space-y-3">
                <label className="flex items-center text-sm font-semibold text-gray-700">
                  <Building2 className="w-4 h-4 mr-2 text-purple-500" />
                  Is-Retailer
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <Controller
                  name="retailer_status"
                  control={control}
                  render={({ field }) => {
                    // If opportunity.istransactingbuyer is true, force Yes and disable buttons
                    const isTransactingBuyer =
                      opportunity.istransactingbuyer === true;
                    const RetailerYes =
                      opportunity.type_of_retailer === 'Retailer';
                    if (
                      opportunity.type_of_retailer === 'Retailer' ||
                      isTransactingBuyer
                    ) {
                      if (field.value !== true) field.onChange(true); // force Yes
                    }
                    return (
                      <div className="flex items-center space-x-4">
                        <button
                          type="button"
                          onClick={() => field.onChange(true)}
                          disabled={
                            isTransactingBuyer ||
                            RetailerYes ||
                            callStatusSelection === 'notconnect'
                          }
                          className={`px-8 py-2 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg ${field.value === true
                            ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-red-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200 shadow-gray-200'
                            } ${isTransactingBuyer || RetailerYes || callStatusSelection === 'notconnect' ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          onClick={() => field.onChange(false)}
                          disabled={
                            isTransactingBuyer ||
                            RetailerYes ||
                            callStatusSelection === 'notconnect'
                          }
                          className={`px-8 py-2 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg ${field.value === false
                            ? 'bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-green-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200 shadow-gray-200'
                            } ${isTransactingBuyer || RetailerYes || callStatusSelection === 'notconnect' ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                          No
                        </button>
                      </div>
                    );
                  }}
                />
                {errors.retailer_status && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.retailer_status.message}
                  </p>
                )}
              </div>

              {/* Intensity of Connect */}
              <div className="space-y-2">
                <label className="flex items-center text-sm font-semibold text-gray-700">
                  <Target className="w-4 h-4 mr-2 text-orange-500" />
                  Status{' '}
                  {retailerStatus && (
                    <span className="text-red-500 ml-1">*</span>
                  )}
                </label>
                <Controller
                  name="intensity_connect"
                  control={control}
                  render={({ field }) => (
                    <div className="relative">
                      <select
                        {...field}
                        disabled={
                          !retailerStatus ||
                          callStatusSelection === 'notconnect'
                        }
                        className={`w-full px-4 py-4 border-2 rounded-xl appearance-none bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 shadow-sm hover:border-gray-300 ${!retailerStatus
                          ? 'opacity-70 cursor-not-allowed bg-gray-100'
                          : ''
                          }`}
                      >
                        <StatusOptions
                          filterOut={['Full Closure Required']}
                          defaultValue="New"
                        />
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                    </div>
                  )}
                />
                {errors.intensity_connect && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.intensity_connect.message}
                  </p>
                )}
              </div>

              {/* Name */}
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                    <User className="w-4 h-4 mr-2 text-blue-500" />
                    Name
                    {requiresMandatoryFields && retailerStatus && (
                      <span className="text-red-500 ml-1">*</span>
                    )}
                  </label>
                  <Controller
                    name="name"
                    control={control}
                    render={({ field }) => (
                      <input
                        {...field}
                        disabled={
                          !retailerStatus ||
                          callStatusSelection === 'notconnect'
                        }
                        placeholder="Enter your Name..."
                        className={`w-full px-4 py-4 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 shadow-sm hover:border-gray-300 ${!retailerStatus
                          ? 'opacity-70 cursor-not-allowed bg-gray-100'
                          : ''
                          } ${errors.name ? 'border-red-300' : 'border-gray-200'}`}
                      />
                    )}
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.name.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <MapPin className="w-6 h-4 mr-2 text-red-500" />
                  Location
                  {requiresMandatoryFields && retailerStatus && (
                    <span className="text-red-500 ml-1">*</span>
                  )}
                </label>

                <Controller
                  name="location"
                  control={control}
                  render={({ field }) => (
                    <div
                      className={
                        !retailerStatus || callStatusSelection === 'notconnect'
                          ? 'opacity-50 pointer-events-none'
                          : ''
                      }
                    >
                      <LocationSelect
                        field={{
                          ...field,
                          disabled: !retailerStatus,
                        }}
                        error={errors.location?.message}
                      />
                    </div>
                  )}
                />

                {errors.location && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.location.message}
                  </p>
                )}
              </div>

              {/* Product Preference - Multi Select Searchable Dropdown */}
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <Target className="w-4 h-4 mr-2 text-indigo-500" />
                  Product Preference
                  {requiresMandatoryFields && retailerStatus && (
                    <span className="text-red-500 ml-1">*</span>
                  )}
                </label>
                <Controller
                  name="preferred_product"
                  control={control}
                  render={({ field }) => (
                    <div
                      className={
                        !retailerStatus || callStatusSelection === 'notconnect'
                          ? 'opacity-50 pointer-events-none'
                          : ''
                      }
                    >
                      <ProductSelect
                        field={{
                          ...field,
                          disabled: !retailerStatus,
                        }}
                        error={errors.preferred_product?.message}
                      />
                    </div>
                  )}
                />
                {errors.preferred_product && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.preferred_product.message}
                  </p>
                )}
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

              {/* Next Follow-up */}
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 mr-2 text-blue-500" />
                  Next Follow-up
                  {/* {requiresMandatoryFields && retailerStatus && (
                    <span className="text-red-500 ml-1">*</span>
                  )} */}
                </label>
                <Controller
                  name="next_follow_up"
                  control={control}
                  render={({ field }) => {
                    return (
                      <input
                        {...field}
                        type="datetime-local"
                        min={minDateStr ? `${minDateStr}T00:00` : undefined}
                        max={maxDateStr ? `${maxDateStr}T23:59` : undefined}
                        disabled={true}
                        value={nextFollowUpDateTime}
                        onChange={(e) =>
                          setNextFollowUpDateTime(e.target.value)
                        }
                        className={`w-full px-4 py-4 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 shadow-sm hover:border-gray-300 cursor-not-allowed bg-gray-100 ${!retailerStatus ||
                          callStatusSelection === 'notconnect'
                          ? 'opacity-70 cursor-not-allowed bg-gray-100'
                          : ''
                          } ${errors.next_follow_up
                            ? 'border-red-300'
                            : 'border-gray-200'
                          }`}
                      />
                    );
                  }}
                />
                {errors.next_follow_up && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.next_follow_up.message}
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
                <Controller
                  name="additional_notes"
                  control={control}
                  render={({ field }) => (
                    <textarea
                      {...field}
                      placeholder="Enter additional notes..."
                      className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 shadow-sm hover:border-gray-300"
                      rows={3}
                    />
                  )}
                />
              </div>
            </div>
          </div>

          {/* Lead Transfer Section */}
          {showLeadTransferSection && (
            <LeadTransferComponent
              opportunity={opportunity}
              onTransferSuccess={() => setShowLeadTransferSection(false)}
            />
          )}

          {/* Action Buttons */}
          <div className="mx-4 mt-6 mb-6 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden sticky bottom-0">
            <div className="p-6 space-y-4">
              {/* Conditionally render action buttons based on callStatusSelection */}
              {callStatusSelection === 'connected' && (
                <button
                  type="submit"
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
                      {pageContext === 'calldetails'
                        ? 'Save & Next Lead'
                        : 'Save'}
                    </>
                  )}
                </button>
              )}
              {callStatusSelection === 'notconnect' && (
                <button
                  type="submit"
                  onClick={handleCallNotConnected}
                  className="w-full bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-semibold py-3.5 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center"
                >
                  <PhoneOff className="w-5 h-5 mr-3" />
                  Mark Call Not Connected
                </button>
              )}
            </div>
          </div>
        </form>
      )}
      {/* Cart Popup */}
      {showProfilePopup && (
        <CartPopupComponent
          cart={cart}
          setShowProfilePopup={setShowProfilePopup}
        ></CartPopupComponent>
      )}
      {/* Enquiry Popup */}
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

      {/* console.log(orderDetails); */}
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

export default MiniCloserForm;
