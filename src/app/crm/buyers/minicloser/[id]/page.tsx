'use client';

import BackAndHome from '@/components/crm/backandhome';
import { UserContext } from '@/state';
import { Sparkles } from 'lucide-react';
import { useParams } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import MiniCloserForm from '../../../../../components/crm/minicloserform';
import Loading from '../../../../../components/misc/loading';
import { Opportunity } from '@/lib/types/common';

const MiniCloser: React.FC = () => {
  const params = useParams();
  const user = UserContext();
  const oppurtunityId = params.id;
  // const router = useRouter();
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOpportunity = async () => {
      if (!oppurtunityId) return;

      try {
        const response = await fetch(
          `/api/opportunities?email=${
            user.firebaseUserState?.email
          }&user_id=${encodeURIComponent(oppurtunityId as string)}`
        );
        console.log('Fetching opportunity for user:', oppurtunityId);
        console.log(response);
        if (!response.ok) {
          throw new Error('Failed to fetch opportunity');
        }
        const data = await response.json();
        console.log(data);
        // Find the specific opportunity with this phone number
        const foundOpportunity = data?.data?.find(
          (opp: Opportunity) => opp.opportunity_id === oppurtunityId
        );

        if (!foundOpportunity) {
          throw new Error('Opportunity not found');
        }

        setOpportunity(foundOpportunity);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchOpportunity();
  }, [oppurtunityId, user]);

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return (
      <div className="max-w-sm mx-auto bg-gradient-to-br from-red-50 to-rose-100 min-h-screen flex items-center justify-center">
        <div className="text-center p-6">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <p className="text-red-600 font-semibold">Error: {error}</p>
        </div>
      </div>
    );
  }

  if (!opportunity) {
    return (
      <div className="max-w-sm mx-auto bg-gradient-to-br from-yellow-50 to-amber-100 min-h-screen flex items-center justify-center">
        <div className="text-center p-6">
          <div className="text-yellow-500 text-6xl mb-4">🔍</div>
          <p className="text-yellow-800 font-semibold">No opportunity found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 min-h-screen">
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 px-6 py-5 text-white shadow-xl">
        {/* Navigation Buttons */}
        <BackAndHome />

        <h1 className="text-2xl font-bold flex items-center">
          <Sparkles className="w-6 h-6 mr-2 text-yellow-300" />
          Mini Closure
        </h1>
      </div>
      <MiniCloserForm
        opportunity={opportunity}
        onSaveAndNext={() => {}}
        pageContext="minicloserslist"
      />
    </div>
  );
};

export default MiniCloser;
