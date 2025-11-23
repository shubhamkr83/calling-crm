'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { CheckCircle, Sparkles } from 'lucide-react';
import { UserContext } from '@/state';
import MiniCloserForm from '../../../../../components/crm/minicloserform';
import BackAndHome from '@/components/crm/backandhome';
import Loading from '../../../../../components/misc/loading';
import { Opportunity } from '@/lib/types/common';

interface DailyTasksData {
  today_opportunities: number;
  full_Closure_opp: number;
  opportunity_id: string;
}

const CallDetailsForm = () => {
  const [dailyTasksData, setDailyTasksData] = useState<DailyTasksData | null>(
    null
  );
  const params = useParams();
  const router = useRouter();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentOpportunity, setCurrentOpportunity] =
    useState<Opportunity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // const [totalOpportunities, setTotalOpportunities] = useState(0);
  const user = UserContext();

  useEffect(() => {
    const fetchDailyOpportunities = async () => {
      try {
        const response = await fetch(
          `/api/dailytasks?email=${user.firebaseUserState?.email}`
        );
        if (!response.ok) {
          throw new Error('Failed to fetch opportunities');
        }
        const data = await response.json();
        setDailyTasksData(data.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    const fetchOpportunities = async () => {
      try {
        const response = await fetch(
          `/api/activecalldetails?email=${user.firebaseUserState?.email}`
        );
        const data = await response.json();

        if (!data.success) {
          throw new Error('Failed to fetch opportunities');
        }

        // Store total count
        // setTotalOpportunities(data.data.length);

        // Combine all opportunity types from the response
        const allOpportunities = [...data.data.new_opportunities];
        setOpportunities(allOpportunities);

        // Find initial index based on URL param
        const initialIndex = allOpportunities.findIndex(
          (opp: Opportunity) => opp.opportunity_id === params.id
        );

        if (initialIndex !== -1) {
          setCurrentIndex(initialIndex);
        } else if (allOpportunities.length > 0) {
          // Redirect to first opportunity if current ID not found
          router.replace(
            `/crm/buyers/calldetails/${allOpportunities[0].opportunity_id}`
          );
        } else {
          throw new Error('No opportunities found');
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'An unknown error occurred'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDailyOpportunities();
    fetchOpportunities();
  }, [params.id, router, user.firebaseUserState?.email]);

  // Add redirect condition when fullClosureFormCount > 0

  useEffect(() => {
    const fullClosureFormCount = dailyTasksData?.full_Closure_opp || 0;

    if (fullClosureFormCount > 0) {
      router.push('/crm/buyers/dailytasks');
    }
  }, [dailyTasksData, router]);

  useEffect(() => {
    const opportunity = opportunities[currentIndex];
    console.log('opportunity', opportunity);
    setCurrentOpportunity(opportunity);
  }, [currentIndex, opportunities]);

  const handleSaveAndNext = () => {
    if (opportunities.length === 0) return;

    // Remove the current opportunity from the list (since it's been processed)
    const updatedOpportunities = opportunities.filter(
      (_, index) => index !== currentIndex
    );

    setOpportunities(updatedOpportunities);

    if (updatedOpportunities.length > 0) {
      // Navigate to the next opportunity (or first if we were at the end)
      const nextIndex =
        currentIndex >= updatedOpportunities.length ? 0 : currentIndex;
      setCurrentIndex(nextIndex);
      router.push(
        `/crm/buyers/calldetails/${updatedOpportunities[nextIndex].opportunity_id}`
      );
    } else {
      // No more opportunities available
      router.push('/crm/buyers/dailytasks');
    }
  };

  const fullClosureFormCount = dailyTasksData?.full_Closure_opp || 0;

  if (loading) {
    return <Loading />;
  }

  // Add early return if redirecting
  if (fullClosureFormCount > 0) {
    return <Loading />; // Or you can return null since redirect will happen
  }

  if (error || opportunities.length === 0) {
    return (
      <div className="max-w-sm mx-auto bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 min-h-screen">
        {/* Header with Gradient */}
        <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 px-6 py-8 text-white shadow-xl">
          <h1 className="text-2xl font-bold flex items-center">
            <Sparkles className="w-6 h-6 mr-2 text-yellow-300" />
            Lead Management
          </h1>
        </div>

        {/* No Opportunities Message */}
        <div className="bg-white mx-4 mt-8 rounded-2xl shadow-xl p-8 border border-blue-100 text-center">
          <div className="mb-6">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              No Opportunities Found
            </h2>
            <p className="text-gray-600">
              There are currently no leads assigned to you.
            </p>
          </div>

          <button
            onClick={() => router.push('/crm/buyers/dailytasks')}
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-200"
          >
            Go Back To Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 min-h-screen">
      {/* Header with Gradient */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 px-6 py-8 text-white shadow-xl">
        {/* Navigation Buttons */}
        <BackAndHome />

        <h1 className="text-2xl font-bold flex items-center">
          <Sparkles className="w-6 h-6 mr-2 text-yellow-300" />
          Lead Management
        </h1>
      </div>

      {/* Progress Section with Enhanced Design */}
      <div className="bg-white mx-4 -mt-4 rounded-2xl shadow-xl p-6 border border-blue-100">
        <div className="text-center">
          <div className="inline-flex items-center bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
            <CheckCircle className="w-4 h-4 mr-2" />
            {opportunities.length} Leads Remaining
          </div>
        </div>
      </div>
      {/* MiniCloserForm with API data */}
      {currentOpportunity && (
        <MiniCloserForm
          opportunity={currentOpportunity}
          onSaveAndNext={handleSaveAndNext}
          pageContext="calldetails"
        />
      )}
    </div>
  );
};

export default CallDetailsForm;
