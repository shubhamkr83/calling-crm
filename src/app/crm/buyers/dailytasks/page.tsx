/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import { UserContext } from '@/state';
import { Phone, Sparkles, Target, TrendingUp, Users, User } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import Loading from '../../../../components/misc/loading';
import { Opportunity } from '@/lib/types/common';

interface TaskCardProps {
  title: string;
  subtitle: string;
  buttonText: string;
  buttonColor: string;
  textColor: string;
  icon: React.ReactNode;
  isAlert?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}

interface DailyTasksData {
  today_opportunities: number;
  full_Closure_opp: number;
  opportunity_id: string;
}

const TaskCard: React.FC<TaskCardProps> = ({
  title,
  subtitle,
  buttonText,
  buttonColor,
  textColor,
  icon,
  isAlert = false,
  onClick,
  disabled = false,
}) => (
  <div
    className={`rounded-2xl p-6 mb-6 shadow-lg border transition-all duration-300 hover:shadow-xl transform hover:scale-105 ${
      isAlert
        ? 'bg-gradient-to-br from-red-50 via-rose-50 to-red-100 border-red-200 shadow-red-100'
        : 'bg-gradient-to-br from-white via-gray-50 to-white border-gray-200 shadow-gray-100'
    } ${disabled ? 'opacity-60 pointer-events-none' : ''}`}
  >
    <div className="flex items-center mb-4">
      <div
        className={`p-3 rounded-xl shadow-lg ${
          isAlert
            ? 'bg-gradient-to-br from-red-500 to-rose-600'
            : 'bg-gradient-to-br from-blue-500 to-indigo-600'
        }`}
      >
        {/* {React.cloneElement(icon as React.ReactElement, { className: 'w-6 h-6 text-white' })} */}
      </div>
      <div className="ml-4">
        <h3
          className={`font-bold text-lg ${textColor} ${
            disabled ? 'text-gray-400' : ''
          }`}
        >
          {title}
        </h3>
        <p
          className={`text-gray-500 text-sm font-medium ${
            disabled ? 'text-gray-300' : ''
          }`}
        >
          {subtitle}
        </p>
      </div>
    </div>

    <button
      className={`w-full py-4 px-6 rounded-xl font-bold text-white transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl ${buttonColor} ${
        disabled ? 'bg-gray-300 cursor-not-allowed' : ''
      }`}
      onClick={onClick}
      disabled={disabled}
    >
      {buttonText}
    </button>
  </div>
);

const CircularProgress: React.FC<{
  percentage: number;
  color: string;
  label: string;
  bgColor: string;
}> = ({ percentage, color, label, bgColor }) => {
  const [animatedPercentage, setAnimatedPercentage] = useState(0);
  const [displayPercentage, setDisplayPercentage] = useState(0);

  useEffect(() => {
    // Reset animation when percentage changes
    setAnimatedPercentage(0);
    setDisplayPercentage(0);

    const duration = 1000; // Animation duration in ms
    const startTime = performance.now();
    const startValue = 0;
    const endValue = percentage;

    const animate = (currentTime: number) => {
      const elapsedTime = currentTime - startTime;
      const progress = Math.min(elapsedTime / duration, 1);

      // Ease-out function for smoother animation
      const easedProgress = 1 - Math.pow(1 - progress, 3);

      const currentValue = Math.floor(
        startValue + (endValue - startValue) * easedProgress
      );

      setAnimatedPercentage(currentValue);
      setDisplayPercentage(currentValue);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [percentage]);

  return (
    <div className="flex flex-col items-center p-4">
      <div className="relative mb-4">
        <div className="w-20 h-20">
          <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 36 36">
            <path
              className="text-gray-200"
              strokeDasharray="100, 100"
              d="M18 2.0845
                a 15.9155 15.9155 0 0 1 0 31.831
                a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              className={color}
              strokeDasharray={`${animatedPercentage}, 100`}
              d="M18 2.0845
                a 15.9155 15.9155 0 0 1 0 31.831
                a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className={`w-14 h-14 rounded-full ${bgColor} flex items-center justify-center shadow-lg transition-all duration-300`}
            >
              <span className="text-sm font-bold text-white">
                {displayPercentage}
              </span>
            </div>
          </div>
        </div>
      </div>
      <span className="text-sm font-semibold text-gray-700 text-center leading-tight">
        {label}
      </span>
    </div>
  );
};

const DailyTasks: React.FC = () => {
  const [dailyTasksData, setDailyTasksData] = useState<DailyTasksData | null>(
    null
  );
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const user = UserContext();
  const router = useRouter();
  console.log('user', user.firebaseUserState);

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

        if (!response.ok) {
          throw new Error('Failed to fetch opportunities');
        }
        const data = await response.json();
        setOpportunities(data.data.new_opportunities);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchDailyOpportunities();
    fetchOpportunities();
  }, [user.firebaseUserState?.email]);

  const fullClosureFormCount = dailyTasksData?.full_Closure_opp || 0;
  const callListCount = dailyTasksData?.today_opportunities || 0;

  const isCallListEmpty = callListCount === 0;
  const isFullCloserListEmpty = fullClosureFormCount === 0;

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

  return (
    <div className="max-w-sm mx-auto bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 min-h-screen pb-10">
      {/* Header with Gradient */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 px-6 py-8 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center mb-2">
              <Sparkles className="w-8 h-8 mr-3 text-yellow-300" />
              Daily Tasks
            </h1>
            <div className="text-left">
              <div className="text-m opacity-90 mb-1">
                Today: {new Date().toLocaleDateString()}
              </div>
            </div>
          </div>
          <div>
            <button className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <User
                className="w-5 h-5 text-white"
                onClick={() => {
                  router.push('/crm/buyers/profile');
                }}
              />
            </button>
            <Link href="/crm/buyers/profile">Profile</Link>
          </div>
        </div>
      </div>

      {/* Progress Section */}
      <div className="bg-white mx-4 -mt-6 rounded-2xl shadow-xl border border-blue-100 overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-4 border-b border-indigo-100">
          <h2 className="text-lg font-bold text-gray-900 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-indigo-600" />
            Progress Overview
          </h2>
        </div>

        <div className="flex justify-around py-2 bg-gradient-to-br from-gray-50 to-white">
          <CircularProgress
            percentage={fullClosureFormCount}
            color="text-red-500"
            label="Closure Form"
            bgColor="bg-gradient-to-br from-red-500 to-rose-600"
          />
          <CircularProgress
            percentage={callListCount}
            color="text-blue-500"
            label="Pending New Calls"
            bgColor="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
        </div>
      </div>

      {/* Task Cards Section */}
      <div className="px-4 mt-8">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-2 flex items-center">
            <Target className="w-5 h-5 mr-2 text-blue-600" />
            Active Tasks
          </h2>
          <div className="h-1 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full w-16"></div>
        </div>

        {/* Show Mini Closer in Active Tasks if count is not 0 */}

        {!isFullCloserListEmpty && (
          <TaskCard
            title="Full Closer List"
            subtitle={`${fullClosureFormCount} Leads Remaining`}
            buttonText="Start Full Closure"
            buttonColor="bg-gradient-to-r from-purple-500 via-purple-600 to-pink-600 hover:from-purple-600 hover:via-purple-700 hover:to-pink-700"
            textColor="text-purple-600"
            icon={<Target />}
            onClick={() => {
              router.push(
                '/crm/buyers/minicloserslist?status=Full Closure Required'
              );
            }}
          />
        )}
        {opportunities && (
          <TaskCard
            title="Today's Call List"
            subtitle={`${callListCount} Leads Remaining`}
            buttonText={
              isCallListEmpty ? 'No Leads Available' : "Start Today's Call List"
            }
            buttonColor={
              isCallListEmpty
                ? 'bg-gray-400'
                : 'bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-600 hover:via-blue-700 hover:to-indigo-700'
            }
            textColor="text-blue-600"
            icon={<Phone />}
            onClick={() => {
              router.push(
                `/crm/buyers/calldetails/${opportunities[0].opportunity_id}`
              );
            }}
            disabled={isCallListEmpty || !isFullCloserListEmpty}
          />
        )}

        {/* Quick Actions Section */}
        <div className="mt-8">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <Users className="w-5 h-5 mr-2 text-purple-600" />
            Quick Actions
          </h3>
          <div className="h-0.5 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full w-12 mb-6"></div>

          {/* Quick Actions Side by Side Sections */}
          <div className="grid grid-cols-2 gap-4">
            {/* Active Leads Section */}
            <Link
              href="minicloserslist?status=miniclosures"
              className="bg-gradient-to-br from-white to-gray-50 hover:from-purple-50 hover:to-pink-50 text-gray-700 hover:text-purple-700 font-semibold py-4 px-4 rounded-xl border-2 border-gray-200 hover:border-purple-300 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex flex-col items-center justify-center space-y-2"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center shadow-lg">
                <Target className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm">Active Leads</span>
            </Link>

            {/* Lead creation section */}
            <Link
              href="createlead"
              className="bg-gradient-to-br from-white to-gray-50 hover:from-purple-50 hover:to-pink-50 text-gray-700 hover:text-purple-700 font-semibold py-4 px-4 rounded-xl border-2 border-gray-200 hover:border-purple-300 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex flex-col items-center justify-center space-y-2"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center shadow-lg">
                <Target className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm">Create Lead</span>
            </Link>

            <Link
              href="myleads"
              className="bg-gradient-to-br from-white to-gray-50 hover:from-purple-50 hover:to-pink-50 text-gray-700 hover:text-purple-700 font-semibold py-4 px-4 rounded-xl border-2 border-gray-200 hover:border-purple-300 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex flex-col items-center justify-center space-y-2"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center shadow-lg">
                <Target className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm">My Created Leads</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyTasks;
