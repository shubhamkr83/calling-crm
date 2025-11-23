'use client';

import React, { useState, useEffect } from 'react';
import { UserContext } from '@/state';
import { useForm, Controller } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import BackAndHome from '@/components/crm/backandhome';
import { Sparkles, TrendingUp, X } from 'lucide-react';
// import { redisService, RedisService } from '@/lib/redis';

const createLeadSchema = z
  .object({
    phone_number: z
      .string()
      .min(1, 'Phone number is required')
      .regex(
        /^\+91[6-9]\d{9}$|^[6-9]\d{9}$/,
        'Phone number must be 10 digit including country code'
      ),
    name: z.string().min(1, 'Name is required'),
    location: z.string().optional(),
    preferred_product: z
      .array(z.object({ value: z.string(), label: z.string() }))
      .optional(),
    assign_to: z.string().optional(),
    assign_to_caller: z.string().optional(),
    notes: z.string(),
  })
  .refine(
    (data) => {
      // Make notes mandatory only when assign_to is not 'My Self'
      if (
        data.assign_to !== 'My Self' &&
        (!data.notes || data.notes.trim().length === 0)
      ) {
        return false;
      }
      return true;
    },
    {
      message: 'Please enter notes',
      path: ['notes'],
    }
  )
  .refine(
    (data) => {
      // At least one of assign_to or assign_to_caller must be selected
      return data.assign_to !== '' || data.assign_to_caller !== '';
    },
    {
      message: 'Please select either Assign To Caller or Assign To Category',
      path: ['assign_to_caller'], // Show error on caller field
    }
  )
  .refine(
    (data) => {
      // At least one of assign_to or assign_to_caller must be selected
      return data.assign_to !== '' || data.assign_to_caller !== '';
    },
    {
      message: 'Please select either Assign To Caller or Assign To Category',
      path: ['assign_to'], // Also show error on category field
    }
  );

type CreateLeadFormData = z.infer<typeof createLeadSchema>;

interface Toast {
  id: number;
  message: string;
  type: 'error' | 'success' | 'warning' | 'info';
}

interface BuyerDetails {
  opportunity_id: string;
  name: string;
  location: string;
  task: string;
  phone: string;
  requirement: string | null;
  assigned_to: string;
  priority: number;
  type_of_retailer: string;
  context_transfer_link: string | null;
  next_followup: string;
}

interface CallerDetail {
  email: string;
  name: string;
  phone: string;
  role: string;
}

const CreateLeadForm: React.FC = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const user = UserContext();
  const router = useRouter();
  const [existingBuyerDetails, setExistingBuyerDetails] =
    useState<BuyerDetails | null>(null);
  const [callerDetails, setCallerDetails] = useState<CallerDetail[]>([]);
  const [loadingCallers, setLoadingCallers] = useState(false);

  // Fetch caller details with role=calling
  const fetchCallerDetails = async () => {
    setLoadingCallers(true);
    try {
      const response = await fetch(
        '/api/callerdetails?role=calling,calling lead'
      );
      const data = await response.json();

      if (data.success) {
        setCallerDetails(data.data);
      } else {
        console.error('Failed to fetch caller details:', data.error);
      }
    } catch (error) {
      console.error('Error fetching caller details:', error);
    } finally {
      setLoadingCallers(false);
    }
  };

  // Fetch caller details on component mount
  useEffect(() => {
    fetchCallerDetails();
  }, []);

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

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreateLeadFormData>({
    resolver: zodResolver(createLeadSchema),
    mode: 'onChange',
    defaultValues: {
      phone_number: '+91',
      name: 'Guest',
      assign_to: '',
      assign_to_caller: '',
      notes: '',
    },
  });

  const watchAssignTo = watch('assign_to');
  const watchAssignToCaller = watch('assign_to_caller');

  const checkBuyerOpportunity = async (
    phoneNumber: string
  ): Promise<{ exists: boolean; data: BuyerDetails | null }> => {
    try {
      const response = await fetch(`/api/findopportunity?phone=${phoneNumber}`);

      const result = await response.json();
      const resultData = result.data[0];

      if (response.status === 404) {
        return { exists: false, data: null };
      } else if (response.status === 200) {
        const buyerDetails = {
          opportunity_id: resultData.opportunity_id || '',
          name: resultData.name || '',
          location: resultData.location || '',
          task: resultData.task || '',
          phone: resultData.buyer,
          requirement: resultData.requirement || null,
          assigned_to: resultData.assigned_to,
          priority: resultData.priority || 0,
          type_of_retailer: resultData.type_of_retailer || '',
          context_transfer_link: resultData.context_transfer_link || null,
          next_followup: resultData.next_followup || '',
        };

        setExistingBuyerDetails(buyerDetails);
        return { exists: true, data: buyerDetails };
      }

      // Default fallback for any other status codes
      return { exists: false, data: null };
    } catch (error) {
      console.error('Error checking buyer existence:', error);
      return { exists: false, data: null };
    }
  };

  const updateOtherLeadsStatus = async (
    phoneNumber: string,
    excludeLeadId?: string
  ) => {
    try {
      const response = await fetch('/api/updateleadstatus', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: phoneNumber,
          status: 'Lead dropped – give up',
          excludeId: excludeLeadId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Failed to update other leads status:', errorData);
        showToast('Warning: Could not update other leads status', 'warning');
      } else {
        const result = await response.json();
        console.log(
          `Updated ${result.data.updatedCount} other leads to "Lead dropped – give up" status`
        );
        if (result.data.updatedCount > 0) {
          showToast(
            `Marked ${result.data.updatedCount} other leads as "Lead dropped – give up"`,
            'info'
          );
        }
      }
    } catch (error) {
      console.error('Error updating other leads status:', error);
      showToast('Warning: Could not update other leads status', 'warning');
    }
  };

  const checkBuyerExists = async (name: string, phoneNumber: string) => {
    try {
      const response = await fetch(
        'https://api.navofashion.in/v1/user/buyer/create',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            phone: phoneNumber,
            name: name, // Default name or you can make this parameter optional
            created_by: user.firebaseUserState.email,
          }),
        }
      );

      const responsedata = await response.json();

      // Check if the response indicates the user already exists
      // This might depend on the API's specific response structure for existing users
      if (response.status === 409) {
        return true;
      } else if (response.status === 201) {
        return false;
      }

      if (!response.ok) {
        throw new Error(
          `Failed to check buyer existence: ${responsedata.message || response.statusText}`
        );
      }

      return false;
    } catch (error) {
      console.error('Error checking buyer existence:', error);
      return false;
    }
  };

  const checkKamApi = async (phoneNumber: string) => {
    try {
      const response = await fetch(`/api/checkkam?phone=${phoneNumber}`);

      if (response.status === 404) {
        return { exists: false, data: null };
      } else if (response.status === 200) {
        const result = await response.json();
        return { exists: true, data: result.data[0] };
      }

      return { exists: false, data: null };
    } catch (error) {
      console.error('Error checking KAM:', error);
      return { exists: false, data: null };
    }
  };

  const getUserId = async (
    phoneNumber: string
  ): Promise<{ success: boolean; userId?: string; error?: string }> => {
    try {
      const response = await fetch(`/api/getuserid?phone=${phoneNumber}`);

      if (response.status === 404) {
        return { success: false, error: 'User not found' };
      } else if (response.status === 200) {
        const result = await response.json();
        return { success: true, userId: result.data.user_id };
      } else {
        const errorData = await response.json();
        return {
          success: false,
          error: errorData.error || 'Failed to get user ID',
        };
      }
    } catch (error) {
      console.error('Error getting user ID:', error);
      return { success: false, error: 'Network error while fetching user ID' };
    }
  };

  const getBuyIntent = async (
    userId: string
  ): Promise<{ success: boolean; buyIntentId?: string; error?: string }> => {
    try {
      const response = await fetch(
        `/api/buyintent?userid=${encodeURIComponent(userId)}`
      );

      if (response.status === 200) {
        const result = await response.json();
        if (result.success && result.data && result.data.length > 0) {
          // Get _id from the first item in the array (index 0)
          const buyIntentId = result.data[0].id || result.data[0]._id;
          return { success: true, buyIntentId: buyIntentId };
        } else {
          return { success: false, error: 'No buy intent found' };
        }
      } else {
        const errorData = await response.json();
        return {
          success: false,
          error: errorData.error || 'Failed to get buy intent',
        };
      }
    } catch (error) {
      console.error('Error getting buy intent:', error);
      return {
        success: false,
        error: 'Network error while fetching buy intent',
      };
    }
  };

  const ExistingBuyerleadCreate = async (
    data: CreateLeadFormData,
    buyerDetails: BuyerDetails
  ) => {
    // Call APIs to get context_transfer_link
    let contextTransferLink = buyerDetails.context_transfer_link || '';

    try {
      // First call getuserid API
      const userIdResult = await getUserId(buyerDetails.phone);

      if (userIdResult.success && userIdResult.userId) {
        // Then call buyintent API with the userId
        const buyIntentResult = await getBuyIntent(userIdResult.userId);

        if (buyIntentResult.success && buyIntentResult.buyIntentId) {
          contextTransferLink = buyIntentResult.buyIntentId;
        }
      }
    } catch (error) {
      console.error('Error fetching context transfer link:', error);
      // Continue with existing context_transfer_link if API calls fail
    }

    let finalAssignedTo = buyerDetails.assigned_to;

    if (data.assign_to_caller) {
      finalAssignedTo = data.assign_to_caller;
    }

    // Direct assignment if assign_to is 'My Self'
    if (data.assign_to === 'My Self') {
      finalAssignedTo = user.firebaseUserState.email;
    } else {
      // Check KAM details for the buyer
      const kamResult = await checkKamApi(buyerDetails.phone);

      if (kamResult.exists && kamResult.data) {
        const { kam_fixed, key_account_manager } = kamResult.data;

        if (kam_fixed === true) {
          finalAssignedTo = key_account_manager;
        } else if (kam_fixed === false) {
          if (data.assign_to === 'Saree') {
            finalAssignedTo = 'Saree';
          } else if (data.assign_to === 'Readymade') {
            finalAssignedTo = 'Readymade';
          }
        }
      } else {
        // KAM data not found, use existing logic
        if (data.assign_to === 'Saree') {
          finalAssignedTo = 'Saree';
        } else if (data.assign_to === 'Readymade') {
          finalAssignedTo = 'Readymade';
        }
      }
    }

    try {
      const response = await fetch('/api/leadcreate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: buyerDetails.phone,
          name: data.name,
          location: buyerDetails.location || '',
          task: buyerDetails.task || '',
          requirement: buyerDetails.requirement || '',
          assigned_to: finalAssignedTo,
          notes: data.notes,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          type_of_retailer: buyerDetails.type_of_retailer || '',
          context_transfer_link: contextTransferLink,
          next_followup: buyerDetails.next_followup || null,
          created_by: user.firebaseUserState.email,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('API Error Response:', errorData);
        showToast(
          `Failed to create Existing Buyer Lead: ${errorData.details || 'Unknown error'}`,
          'error'
        );
      } else {
        const responseData = await response.json();
        const newLeadId = responseData.data?.id;

        showToast('Existing Buyer Lead Created successfully', 'success');

        // Update other leads with same phone number to "Lead Drop" status
        await updateOtherLeadsStatus(buyerDetails.phone, newLeadId);

        if (data.assign_to == 'My Self') {
          router.push(`/crm/buyers/calldetails/${newLeadId}`);
        } else {
          reset({
            phone_number: '+91',
            name: 'Guest',
            assign_to: '',
            notes: '',
          });
        }
      }
    } catch (error) {
      showToast('Error lead creation failed', 'error');
      console.error('Error lead creation failed:', error);
    }
  };

  const NewBuyerleadCreate = async (data: CreateLeadFormData) => {
    // Call APIs to get context_transfer_link
    let contextTransferLink = '';

    let finalAssignedTo = user.firebaseUserState.email;

    if (data.assign_to_caller) {
      finalAssignedTo = data.assign_to_caller;
    }

    if (data.assign_to === 'My Self') {
      finalAssignedTo = user.firebaseUserState.email;
    } else if (data.assign_to === 'Saree') {
      finalAssignedTo = 'Saree';
    } else if (data.assign_to === 'Readymade') {
      finalAssignedTo = 'Readymade';
    }

    try {
      // First call getuserid API
      const userIdResult = await getUserId(data.phone_number);

      if (userIdResult.success && userIdResult.userId) {
        // Then call buyintent API with the userId
        const buyIntentResult = await getBuyIntent(userIdResult.userId);

        if (buyIntentResult.success && buyIntentResult.buyIntentId) {
          contextTransferLink = buyIntentResult.buyIntentId;
        }
      }
    } catch (error) {
      console.error('Error fetching context transfer link:', error);
      // Continue with empty context_transfer_link if API calls fail
    }

    try {
      const response = await fetch('/api/leadcreate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: data.phone_number,
          name: data.name,
          location: '',
          task: '',
          requirement: '',
          assigned_to: finalAssignedTo,
          notes: data.notes,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          type_of_retailer: '',
          context_transfer_link: contextTransferLink,
          created_by: user.firebaseUserState.email,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('API Error Response:', errorData);
        showToast(
          `Failed to create New Buyer Lead: ${errorData.details || 'Unknown error'}`,
          'error'
        );
      } else {
        const responseData = await response.json();
        const newLeadId = responseData.data?.id;

        showToast('New Buyer Lead Created successfully', 'success');

        if (data.assign_to == 'My Self') {
          router.push(`/crm/buyers/calldetails/${newLeadId}`);
        } else {
          reset({
            phone_number: '+91',
            name: 'Guest',
            assign_to: '',
            notes: '',
          });
        }
      }
    } catch (error) {
      showToast('Error lead creation failed', 'error');
      console.error('Error lead creation failed:', error);
    }
  };

  const handleLeadCreation = async (data: CreateLeadFormData) => {
    try {
      // First check if buyer exists
      const buyerExists = await checkBuyerExists(data.name, data.phone_number);
      console.log('buyerExists= ' + buyerExists);

      if (buyerExists == true) {
        showToast('Buyer already exists', 'success');

        // Second check if opportunity exists
        const opportunityResult = await checkBuyerOpportunity(
          data.phone_number
        );
        console.log('opportunityExist= ' + opportunityResult.exists);

        if (opportunityResult.exists == true && opportunityResult.data) {
          ExistingBuyerleadCreate(data, opportunityResult.data);
        } else if (opportunityResult.exists == false) {
          // const assignee = newAssignCondition(data);
          NewBuyerleadCreate(data);
        }
      } else if (buyerExists == false) {
        showToast('New Buyer Created', 'success');

        // const assignee = newAssignCondition(data);
        NewBuyerleadCreate(data);
      }
    } catch (error) {
      showToast('Error during lead creation process', 'error');
      console.error('Error during lead creation process:', error);
    }
  };

  return (
    <div className="w-full min-h-screen overflow-x-hidden bg-slate-50">
      {/* Toast Container */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center justify-between p-4 rounded-lg shadow-lg max-w-sm transition-all duration-300 transform ${
              toast.type === 'error'
                ? 'bg-red-500 text-white'
                : toast.type === 'success'
                  ? 'bg-green-500 text-white'
                  : toast.type === 'warning'
                    ? 'bg-yellow-500 text-white'
                    : 'bg-blue-500 text-white'
            }`}
          >
            <span className="text-sm font-medium">{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-3 text-white hover:text-gray-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="max-w-sm mx-auto">
        <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 px-6 py-4 text-white shadow-xl relative">
          <BackAndHome />
          <div className="relative z-10">
            <div className="flex items-center space-x-2 mb-2">
              <Sparkles className="w-6 h-6 text-yellow-300" />
              <h1 className="text-2xl font-bold">Create Lead</h1>
            </div>
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-green-300" />
              <p className="text-blue-100 font-medium">
                Create a new buyer lead
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg border border-gray-100 mt-6">
          <form
            className="space-y-6"
            onSubmit={handleSubmit(handleLeadCreation)}
          >
            {/* Phone Number */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <Controller
                name="phone_number"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    type="tel"
                    placeholder="Enter phone number"
                    className="w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 shadow-sm border-gray-200"
                  />
                )}
              />

              {errors.phone_number && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.phone_number.message}
                </p>
              )}
            </div>

            {/* Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Name <span className="text-red-500">*</span>
              </label>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    type="text"
                    placeholder="Enter name"
                    className="w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 shadow-sm border-gray-200"
                  />
                )}
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Caller Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Assign To Caller <span className="text-red-500">*</span>
                <span className="text-xs text-gray-500 ml-1">
                  (Select either this or category below)
                </span>
              </label>
              <Controller
                name="assign_to_caller"
                control={control}
                render={({ field }) => (
                  <select
                    {...field}
                    className={`w-full px-3 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 shadow-sm border-gray-200 custom-dropdown ${
                      loadingCallers || watchAssignTo !== ''
                        ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                        : errors.assign_to_caller
                          ? 'border-red-500'
                          : ''
                    }`}
                    disabled={loadingCallers || watchAssignTo !== ''}
                  >
                    <option value="">
                      {loadingCallers ? 'Loading callers...' : 'Select caller'}
                    </option>
                    {callerDetails.map((caller) => (
                      <option key={caller.email} value={caller.email}>
                        {caller.name}
                      </option>
                    ))}
                  </select>
                )}
              />
              {/* Show mutual exclusion error */}
              {errors.assign_to_caller &&
                errors.assign_to_caller.type === 'custom' && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.assign_to_caller.message}
                  </p>
                )}
            </div>

            {/* Category Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Assign To Category <span className="text-red-500">*</span>
                <span className="text-xs text-gray-500 ml-1">
                  (Select either this or caller above)
                </span>
              </label>
              <Controller
                name="assign_to"
                control={control}
                render={({ field }) => (
                  <select
                    {...field}
                    className={`w-full px-3 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 shadow-sm border-gray-200 custom-dropdown ${
                      watchAssignToCaller !== ''
                        ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                        : errors.assign_to
                          ? 'border-red-500'
                          : ''
                    }`}
                    disabled={watchAssignToCaller !== ''}
                  >
                    <option value="">Select assignee</option>
                    <option value="My Self">My Self</option>
                    <option value="Saree">Saree</option>
                    <option value="Readymade">Readymade</option>
                  </select>
                )}
              />
              {/* Show mutual exclusion error */}
              {errors.assign_to && errors.assign_to.type === 'custom' && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.assign_to.message}
                </p>
              )}
            </div>

            {/* Additional Notes */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Notes{' '}
                {watchAssignTo !== 'My Self' && (
                  <span className="text-red-500">*</span>
                )}
              </label>

              <Controller
                name="notes"
                control={control}
                render={({ field }) => (
                  <textarea
                    {...field}
                    placeholder="Enter notes..."
                    className="w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 shadow-sm border-gray-200 resize-none"
                    rows={3}
                  />
                )}
              />
              {errors.notes && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.notes.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold py-3.5 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center"
            >
              {isSubmitting ? 'Saving...' : 'Create Lead'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateLeadForm;
