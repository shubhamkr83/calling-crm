'use client';

import BackAndHome from '@/components/crm/backandhome';
import {
  Calendar,
  // ChevronRight,
  Filter,
  Search,
  Sparkles,
  Phone,
  User,
  UserCheck,
  FileText,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { UserContext } from '@/state';

interface Lead {
  opportunity_id: string;
  phone_number: string;
  created_at: string;
  source: string;
  notes: string | null;
  status: string;
  created_by: string;
  assigned_to: string;
  priority: string;
  updated_at: string;
  name: string;
  phone: string;
}

interface ApiResponse {
  success: boolean;
  data: Lead[];
  error?: string;
}

const MyLeadsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [sourceFilter, setSourceFilter] = useState<string[]>([]);
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const user = UserContext();

  // Fetch leads from API
  useEffect(() => {
    const fetchLeads = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `/api/mymanualleads?email=${user.firebaseUserState.email}`
        );
        const result: ApiResponse = await response.json();

        if (result.success) {
          setLeads(result.data);
        } else {
          setError(result.error || 'Failed to fetch leads');
        }
      } catch (err) {
        setError('Network error occurred while fetching leads');
        console.error('Error fetching leads:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLeads();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getSourceColor = (source: string) => {
    switch (source.toLowerCase()) {
      case 'manual':
        return 'bg-gradient-to-r from-blue-50 to-indigo-100 text-blue-700 border-blue-200';
      case 'website':
        return 'bg-gradient-to-r from-green-50 to-emerald-100 text-green-700 border-green-200';
      case 'referral':
        return 'bg-gradient-to-r from-purple-50 to-violet-100 text-purple-700 border-purple-200';
      default:
        return 'bg-gradient-to-r from-slate-50 to-gray-100 text-slate-700 border-slate-200';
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

  const filteredLeads = leads
    .filter((lead) => {
      const phoneNumber = lead.phone_number || '';
      const assignedTo = lead.assigned_to || '';

      const matchesSearch =
        phoneNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        assignedTo.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesSource =
        sourceFilter.length === 0 || sourceFilter.includes(lead.source);

      const matchesDate =
        dateFilter === 'all' || isWithinDateRange(lead.created_at, dateFilter);

      return matchesSearch && matchesSource && matchesDate;
    })
    .sort((a, b) => {
      const dateA = new Date(a.created_at).getTime();
      const dateB = new Date(b.created_at).getTime();
      return dateB - dateA;
    });

  const clearAllFilters = () => {
    setSourceFilter([]);
    setDateFilter('all');
  };

  const hasActiveFilters = sourceFilter.length > 0 || dateFilter !== 'all';

  const handleSourceFilterChange = (source: string, checked: boolean) => {
    if (checked) {
      setSourceFilter([...sourceFilter, source]);
    } else {
      setSourceFilter(sourceFilter.filter((s) => s !== source));
    }
  };

  const removeSourceFilter = (source: string) => {
    setSourceFilter(sourceFilter.filter((s) => s !== source));
  };

  // Get unique sources for filter options
  const uniqueSources = [...new Set(leads.map((lead) => lead.source))];

  return (
    <div className="max-w-sm mx-auto bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 min-h-screen">
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 px-6 py-8 text-white shadow-xl">
        {/* Navigation Buttons */}
        <BackAndHome />

        <div className="relative z-10">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-6 h-6 text-yellow-300" />
            <h1 className="text-2xl font-bold">Leads Created by Me</h1>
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
              {/* Source Filter (Multiple Selection) */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-3">
                  Source (Multiple)
                </label>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {uniqueSources.map((source) => (
                    <label
                      key={source}
                      className="flex items-center space-x-3 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={sourceFilter.includes(source)}
                        onChange={(e) =>
                          handleSourceFilterChange(source, e.target.checked)
                        }
                        className="w-4 h-4 text-blue-600 border-2 border-slate-300 rounded focus:ring-blue-500 focus:ring-2"
                      />
                      <span className="text-sm font-medium text-slate-700 flex items-center space-x-2">
                        <span>{source}</span>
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
            </div>
          </div>
        )}

        {/* Enhanced Active Filters Display */}
        {hasActiveFilters && (
          <div className="mt-4 flex flex-wrap gap-2">
            {sourceFilter.map((source) => (
              <span
                key={source}
                className="inline-flex items-center px-3 py-1.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 border border-blue-200 shadow-sm"
              >
                <span>{source}</span>

                <button
                  onClick={() => removeSourceFilter(source)}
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
          </div>
        )}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="px-6 py-16 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-slate-600 font-semibold text-lg mb-2">
            Loading leads...
          </p>
          <p className="text-slate-500">Please wait while we fetch your data</p>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="px-6 py-16 text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <p className="text-red-600 font-semibold text-lg mb-2">
            Error loading leads
          </p>
          <p className="text-slate-500 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-xl font-medium transition-colors"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Enhanced Leads List */}
      {!loading && !error && (
        <div className="px-6 space-y-4">
          {filteredLeads.map((lead: Lead, index) => (
            <Link href={``} key={lead.opportunity_id || index}>
              <div className="group mb-4 bg-white/80 backdrop-blur-sm border-2 border-slate-200 rounded-2xl p-6 hover:shadow-2xl hover:shadow-slate-300/30 transition-all duration-300 cursor-pointer hover:-translate-y-1 hover:bg-white">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center mb-3">
                      <Phone className="w-4 h-4 text-blue-600 mr-2" />
                      <h3 className="font-bold text-slate-800 text-lg transition-colors font-mono truncate">
                        {lead.phone_number}
                      </h3>
                    </div>

                    <div className="space-y-3">
                      {/* Created At */}
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-medium text-slate-700">
                          Created:
                        </span>
                        <span className="text-sm text-slate-600">
                          {formatDate(lead.created_at)}
                        </span>
                      </div>

                      {/* Source */}
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-medium text-slate-700">
                          Source:
                        </span>
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-semibold border ${getSourceColor(
                            lead.source
                          )}`}
                        >
                          <span className="mr-1">{lead.source}</span>
                        </span>
                      </div>

                      {/* Status */}
                      <div className="flex items-center space-x-2">
                        <UserCheck className="w-4 h-4 text-orange-600" />
                        <span className="text-sm font-medium text-slate-700">
                          Status:
                        </span>
                        <span className="text-sm text-slate-600 font-medium truncate">
                          {lead.status}
                        </span>
                      </div>

                      {/* Notes */}
                      <div className="flex items-start space-x-2">
                        <FileText className="w-4 h-4 text-amber-600 mt-0.5" />
                        <div className="flex-1">
                          <span className="text-sm font-medium text-slate-700">
                            Notes:
                          </span>
                          {lead.notes ? (
                            <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                              {lead.notes}
                            </p>
                          ) : (
                            <p className="text-sm text-slate-400 italic mt-1">
                              No notes available
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Assigned To */}
                      <div className="flex items-start space-x-2 border-red-500">
                        <UserCheck className="w-4 h-4 text-indigo-600 mt-0.5" />
                        <div className="flex-1">
                          <div className="text-sm font-medium text-slate-700">
                            Assign To:{' '}
                            <span className="text-slate-600">{lead.name}</span>
                          </div>
                          <div className="text-sm text-slate-600 font-medium mt-1 ml-16">
                            +{lead.phone}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Enhanced Empty State */}
      {!loading && !error && filteredLeads.length === 0 && (
        <div className="px-6 py-16 text-center">
          <div className="text-6xl mb-4">📋</div>
          <p className="text-slate-600 font-semibold text-lg mb-2">
            No leads found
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

export default MyLeadsPage;
