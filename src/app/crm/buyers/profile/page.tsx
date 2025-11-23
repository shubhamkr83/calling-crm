'use client';

import { LucideIcon, Mail, Phone, Sparkles, User } from 'lucide-react';

import React, { useEffect, useState } from 'react';
import { UserContext } from '@/state';
import BackAndHome from '@/components/crm/backandhome';

interface ProfileField {
  label: string;
  value: string;
  icon: LucideIcon;
  editable: boolean;
  type?: string;
}

interface UserData {
  email: string;
  name: string;
  userid: string;
  phone: string;
  role: string;
}

const ProfilePage: React.FC = () => {
  const [profileData, setProfileData] = useState<Partial<UserData>>({});
  const [loading, setLoading] = useState(true);
  const user = UserContext();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const response = await fetch(
          `/api/callerdetails?email=${user.firebaseUserState?.email}`
        );
        const result = await response.json();

        if (result.success && result.data && result.data.length > 0) {
          const userData: UserData = result.data[0];
          setProfileData({
            name: userData.name,
            role: userData.role,
            email: userData.email,
            phone: userData.phone,
          });
        } else {
          setError('No user data found');
        }
      } catch (err) {
        setError('Failed to fetch user details');
        console.error('Error fetching user details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, []);

  const profileFields: ProfileField[] = [
    {
      label: 'Email',
      value: profileData.email || '',
      icon: Mail,
      editable: false,
      type: 'email',
    },
    {
      label: 'Phone Number',
      value: profileData.phone || '',
      icon: Phone,
      editable: false,
      type: 'phone',
    },
  ];

  return (
    <div className="max-w-sm mx-auto bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 min-h-screen pb-8">
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 px-6 py-8 text-white shadow-xl">
        {/* Navigation Buttons */}
        <BackAndHome />

        {/* Header with Gradient */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center mb-2">
              <Sparkles className="w-8 h-8 mr-3 text-yellow-300" />
              Profile
            </h1>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mx-4 -mt-8 mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-2xl">
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Profile Picture Section */}
      <div className="bg-white mx-4 -mt-8 rounded-2xl shadow-xl border border-blue-100 overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-8 border-b border-indigo-100">
          <div className="flex flex-col items-center">
            <div className="relative mb-4">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
                <User className="w-12 h-12 text-white" />
              </div>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-1">
              {profileData.name || 'Loading...'}
            </h2>
            <p className="text-gray-600 font-medium text-sm">
              {profileData.role || 'Loading...'}
            </p>
          </div>
        </div>
      </div>

      {/* Profile Details Section */}
      <div className="px-4 mt-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-4 border-b border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 flex items-center">
              <User className="w-5 h-5 mr-2 text-blue-600" />
              Personal Information
            </h3>
          </div>

          <div className="p-6 space-y-4">
            {profileFields.map((field, index) => {
              const IconComponent = field.icon;
              return (
                <div key={index} className="group">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-sm font-semibold text-gray-700 flex items-center">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center mr-3 shadow-md">
                        <IconComponent className="w-4 h-4 text-white" />
                      </div>
                      {field.label}
                    </label>
                  </div>

                  <div className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-gray-50 to-white border border-gray-200 font-medium text-gray-800">
                    <span>{field.value}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
