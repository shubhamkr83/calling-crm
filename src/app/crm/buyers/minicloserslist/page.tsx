'use client';

import BackAndHome from '@/components/crm/backandhome';
import { UserContext } from '@/state';
import {
  Calendar,
  ChevronRight,
  Clock,
  Filter,
  Search,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import Loading from '../../../../components/misc/loading';

interface Opportunity {
  opportunity_id: string;
  phone_number: string;
  user_id: string;
  name: string;
  location: string;
  notes: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

const MiniClosuresList: React.FC = () => {
  // const router = useRouter();
  const searchParams = useSearchParams();

  const [pageStatus, setPageStatus] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [timeFilter, setTimeFilter] = useState<string>('all');
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const user = UserContext();

  useEffect(() => {
    const status: string = searchParams.get('status') || '';
    if (status != '') setPageStatus(status.toString()); // Set page status from URL param
    if (pageStatus !== null && pageStatus !== '' && pageStatus !== undefined) {
      if (pageStatus !== 'miniclosures') {
        setStatusFilter([pageStatus as string]); // Set status filter
      }
      if (pageStatus === 'miniclosures') {
        setStatusFilter([
          'Bizup explained',
          'Catalogs shared',
          'Call not connected / call back later',
        ]);
      }
    }
  }, [pageStatus]);

  useEffect(() => {
    // if (pageStatus != null || pageStatus != "" || pageStatus != undefined)
    //   setStatusFilter([pageStatus as string]); // Set status filter

    const fetchOpportunities = async () => {
      try {
        const response = await fetch(
          `/api/opportunities?email=${user.firebaseUserState?.email}`
        );
        if (!response.ok) {
          throw new Error('Failed to fetch opportunities');
        }
        const data = await response.json();

        // Define allowed statuses
        const allowedStatuses = [
          'Payment Done on App',
          'Bizup explained',
          'Catalogs shared',
          'Not Interested',
          'Full Closure Required',
          'Call not connected / call back later',
        ];

        // Filter out unwanted statuses and keep only allowed ones
        const filteredData = data.data.filter((opportunity: Opportunity) =>
          allowedStatuses.includes(opportunity.status)
        );

        setOpportunities(filteredData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchOpportunities();
  }, []);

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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string | null | undefined) => {
    if (!status) {
      return 'bg-gradient-to-r from-slate-50 to-gray-100 text-slate-700 border-slate-200';
    }

    switch (status.toLowerCase()) {
      case 'active':
      case 'payment done on app':
        return 'bg-gradient-to-r from-emerald-50 to-green-100 text-emerald-700 border-emerald-200';
      case 'expired':
        return 'bg-gradient-to-r from-rose-50 to-red-100 text-rose-700 border-rose-200';
      case 'pending':
      case 'new':
        return 'bg-gradient-to-r from-amber-50 to-yellow-100 text-amber-700 border-amber-200';
      case 'qualified':
      case 'bizup explained':
        return 'bg-gradient-to-r from-blue-50 to-indigo-100 text-blue-700 border-blue-200';
      case 'hot lead':
      case 'catalogs shared':
        return 'bg-gradient-to-r from-orange-50 to-red-100 text-orange-700 border-orange-200';
      default:
        return 'bg-gradient-to-r from-slate-50 to-gray-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusIcon = (status: string | null | undefined) => {
    if (!status) {
      return '⚪';
    }

    switch (status.toLowerCase()) {
      case 'active':
      case 'payment done on app':
        return '🟢';
      case 'expired':
        return '🔴';
      case 'pending':
      case 'new':
        return '🟡';
      case 'qualified':
      case 'bizup explained':
        return '💎';
      case 'hot lead':
      case 'catalogs shared':
        return '🔥';
      default:
        return '⚪';
    }
  };

  const isWithinDateRange = (dateString: string, filter: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    switch (filter) {
      case 'today':
        return diffDays <= 1;
      case 'week':
        return diffDays <= 7;
      case 'month':
        return diffDays <= 30;
      case 'quarter':
        return diffDays <= 90;
      default:
        return true;
    }
  };

  const isWithinTimeRange = (dateString: string, filter: string) => {
    const date = new Date(dateString);
    const hours = date.getHours();

    switch (filter) {
      case 'morning':
        return hours >= 6 && hours < 12;
      case 'afternoon':
        return hours >= 12 && hours < 17;
      case 'evening':
        return hours >= 17 && hours < 21;
      case 'night':
        return hours >= 21 || hours < 6;
      default:
        return true;
    }
  };

  const filteredOpportunities = opportunities
    .filter((opportunity) => {
      const phoneNumber = opportunity.phone_number || '';
      const name = opportunity.name || '';

      const matchesSearch =
        phoneNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        name.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter.length === 0 ||
        (opportunity.status && statusFilter.includes(opportunity.status));

      const matchesDate =
        dateFilter === 'all' ||
        (opportunity.created_at &&
          isWithinDateRange(opportunity.created_at, dateFilter));

      const matchesTime =
        timeFilter === 'all' ||
        (opportunity.created_at &&
          isWithinTimeRange(opportunity.created_at, timeFilter));

      return matchesSearch && matchesStatus && matchesDate && matchesTime;
    })
    .sort((a, b) => {
      const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
      const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
      return dateB - dateA;
    });

  const clearAllFilters = () => {
    setStatusFilter([]);
    setDateFilter('all');
    setTimeFilter('all');
  };

  const hasActiveFilters =
    statusFilter.length > 0 || dateFilter !== 'all' || timeFilter !== 'all';

  const handleStatusFilterChange = (status: string, checked: boolean) => {
    if (checked) {
      setStatusFilter([...statusFilter, status]);
    } else {
      setStatusFilter(statusFilter.filter((s) => s !== status));
    }
  };

  const removeStatusFilter = (status: string) => {
    setStatusFilter(statusFilter.filter((s) => s !== status));
  };

  // Get unique statuses for filter options
  const uniqueStatuses = [...new Set(opportunities.map((opp) => opp.status))];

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
    <div className="max-w-sm mx-auto bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 min-h-screen">
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 px-6 py-8 text-white shadow-xl">
        {/* Navigation Buttons */}
        <BackAndHome />

        <div className="relative z-10">
          <div className="flex items-center space-x-2 mb-2">
            <Sparkles className="w-6 h-6 text-yellow-300" />
            <h1 className="text-2xl font-bold">Buyer Opportunities</h1>
          </div>
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-green-300" />
            <p className="text-blue-100 font-medium">
              {filteredOpportunities.length} Active{' '}
              {filteredOpportunities.length === 1 ? 'Opportunity' : 'Leads'}
            </p>
          </div>
        </div>
      </div>

      {/* Enhanced Search Bar */}
      <div className="px-6 py-6">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors z-10 pointer-events-none" />
          <input
            type="text"
            placeholder="Search with phone numbers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-14 py-4 border-2 border-slate-200 rounded-2xl bg-white/80 backdrop-blur-sm focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 shadow-lg shadow-slate-200/50 hover:shadow-xl hover:shadow-slate-300/50"
          />
          <button
            onClick={() => setShowFilter(!showFilter)}
            className={`absolute right-4 top-1/2 transform -translate-y-1/2 w-8 h-8 rounded-lg transition-all duration-200 flex items-center justify-center ${
              hasActiveFilters
                ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30'
                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Filter className="w-6 h-6" />
            {hasActiveFilters && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
            )}
          </button>
        </div>

        {/* Enhanced Multi-Filter Dropdown */}
        {showFilter && (
          <div className="mt-4 p-6 bg-white/90 backdrop-blur-lg border-2 border-slate-200 rounded-2xl shadow-2xl shadow-slate-300/30 max-h-96 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2">
                <Filter className="w-5 h-5 text-slate-600" />
                <h3 className="font-bold text-slate-800">Advanced Filters</h3>
              </div>
              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  className="text-sm text-blue-600 hover:text-blue-800 font-semibold bg-blue-50 px-3 py-1 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="space-y-6">
              {/* Status Filter (Multiple Selection) */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-3">
                  Status (Multiple)
                </label>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {uniqueStatuses.map((status) => (
                    <label
                      key={status}
                      className="flex items-center space-x-3 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={statusFilter.includes(status)}
                        onChange={(e) =>
                          handleStatusFilterChange(status, e.target.checked)
                        }
                        className="w-4 h-4 text-blue-600 border-2 border-slate-300 rounded focus:ring-blue-500 focus:ring-2"
                      />
                      <span className="text-sm font-medium text-slate-700 flex items-center space-x-2">
                        <span>{getStatusIcon(status)}</span>
                        <span>{status}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Date Range Filter */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-3">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Date Range
                </label>
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 bg-white font-medium transition-all duration-200"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="quarter">Last 3 Months</option>
                </select>
              </div>

              {/* Time of Day Filter */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-3">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Time of Day
                </label>
                <select
                  value={timeFilter}
                  onChange={(e) => setTimeFilter(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 bg-white font-medium transition-all duration-200"
                >
                  <option value="all">Any Time</option>
                  <option value="morning">Morning (6AM-12PM)</option>
                  <option value="afternoon">Afternoon (12PM-5PM)</option>
                  <option value="evening">Evening (5PM-9PM)</option>
                  <option value="night">Night (9PM-6AM)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Active Filters Display */}
        {hasActiveFilters && (
          <div className="mt-4 flex flex-wrap gap-2">
            {statusFilter.map((status) => (
              <span
                key={status}
                className="inline-flex items-center px-3 py-1.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 border border-blue-200 shadow-sm"
              >
                <span className="mr-1">{getStatusIcon(status)}</span>
                {status}
                <button
                  onClick={() => removeStatusFilter(status)}
                  className="ml-2 text-blue-600 hover:text-blue-800 hover:bg-blue-200 rounded-full w-4 h-4 flex items-center justify-center transition-colors text-xs"
                >
                  ×
                </button>
              </span>
            ))}
            {dateFilter !== 'all' && (
              <span className="inline-flex items-center px-3 py-1.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border border-green-200 shadow-sm">
                <Calendar className="w-3 h-3 mr-1" />
                {dateFilter.charAt(0).toUpperCase() + dateFilter.slice(1)}
                <button
                  onClick={() => setDateFilter('all')}
                  className="ml-2 text-green-600 hover:text-green-800 hover:bg-green-200 rounded-full w-4 h-4 flex items-center justify-center transition-colors text-xs"
                >
                  ×
                </button>
              </span>
            )}
            {timeFilter !== 'all' && (
              <span className="inline-flex items-center px-3 py-1.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-purple-100 to-indigo-100 text-purple-800 border border-purple-200 shadow-sm">
                <Clock className="w-3 h-3 mr-1" />
                {timeFilter.charAt(0).toUpperCase() + timeFilter.slice(1)}
                <button
                  onClick={() => setTimeFilter('all')}
                  className="ml-2 text-purple-600 hover:text-purple-800 hover:bg-purple-200 rounded-full w-4 h-4 flex items-center justify-center transition-colors text-xs"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Enhanced Opportunities List with Masked Phone Numbers */}
      <div className="px-6 space-y-4">
        {filteredOpportunities.map((opportunity: Opportunity, index) => (
          <Link
            href={
              opportunity.status === 'Full Closure Required'
                ? `/crm/buyers/fullcloser/${opportunity.opportunity_id}`
                : `/crm/buyers/minicloser/${opportunity.opportunity_id}`
            }
            key={index}
          >
            <div className="group mb-4 bg-white/80 backdrop-blur-sm border-2 border-slate-200 rounded-2xl p-6 hover:shadow-2xl hover:shadow-slate-300/30 transition-all duration-300 cursor-pointer hover:-translate-y-1 hover:bg-white">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center mb-3">
                    <h3 className="font-bold text-slate-800 text-lg group-hover:text-blue-600 transition-colors font-mono truncate">
                      {maskPhoneNumber(opportunity.phone_number)}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span
                      className={`inline-flex items-center px-3 py-1.5 rounded-xl text-sm font-semibold border ${getStatusColor(
                        opportunity.status
                      )} shadow-sm max-w-full truncate`}
                    >
                      <span className="mr-1 shrink-0">
                        {getStatusIcon(opportunity.status)}
                      </span>
                      <span className="truncate">
                        {' '}
                        {/* Added truncate for text */}
                        {opportunity.status}
                      </span>
                    </span>
                  </div>

                  <div className="text-sm text-slate-500 font-medium">
                    Created: {formatDate(opportunity.created_at)}
                  </div>
                </div>

                <div className="flex-shrink-0 ml-5">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center group-hover:from-blue-600 group-hover:to-indigo-700 transition-all duration-200 shadow-lg shadow-blue-500/30">
                    <ChevronRight className="w-5 h-5 text-white" />
                  </div>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Enhanced Empty State */}
      {filteredOpportunities.length === 0 && !loading && (
        <div className="px-6 py-16 text-center">
          <div className="text-6xl mb-4">🔍</div>
          <p className="text-slate-600 font-semibold text-lg mb-2">
            No opportunities found
          </p>
          <p className="text-slate-500">Try adjusting your search or filters</p>
          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-xl font-medium transition-colors"
            >
              Clear All Filters
            </button>
          )}
        </div>
      )}

      {/* Bottom spacing for mobile */}
      <div className="pb-24"></div>
    </div>
  );
};

export default MiniClosuresList;
