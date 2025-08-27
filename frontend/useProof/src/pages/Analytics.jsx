import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useSite } from '../contexts/SiteContext';
import { 
  BarChart3, 
  Users, 
  Eye, 
  Calendar,
  Download,
  RefreshCw
} from 'lucide-react';
import axios from 'axios';

const Analytics = () => {
  const { siteId } = useParams();
  const { sites } = useSite();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [timeRange, setTimeRange] = useState('7');
  const [error, setError] = useState(null);

  const currentSite = sites.find(site => site._id === siteId);

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`/api/v1/events/sites/${siteId}/analytics?days=${timeRange}`, {
        withCredentials: true
      });
      setAnalytics(response.data.data.summary);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      setError('Failed to load analytics data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [siteId, timeRange]);

  useEffect(() => {
    if (siteId) {
      fetchAnalytics();
    }
  }, [siteId, timeRange, fetchAnalytics]);

  if (!currentSite) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Site not found</h3>
          <p className="mt-1 text-sm text-gray-500">
            The requested website could not be found.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Error loading analytics</h3>
          <p className="mt-1 text-sm text-gray-500">{error}</p>
          <button
            onClick={fetchAnalytics}
            className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const StatCard = ({ title, value, icon: Icon, trend }) => (
    <div className="bg-white overflow-hidden shadow rounded-lg p-6">
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <Icon className="h-8 w-8 text-gray-400" />
        </div>
        <div className="ml-5 w-0 flex-1">
          <dl>
            <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
            <dd className="text-2xl font-semibold text-gray-900">
              {typeof value === 'number' ? value.toLocaleString() : value || 0}
            </dd>
          </dl>
        </div>
      </div>
    </div>
  );

  const avgDailyEvents = analytics?.totalEvents && parseInt(timeRange) > 0 
    ? Math.round(analytics.totalEvents / parseInt(timeRange))
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Analytics for {currentSite.domain}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Track and analyze your website performance
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-300 transition"
          >
            <option value="1">Last 24 hours</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
          <button
            onClick={fetchAnalytics}
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
          <button className="inline-flex items-center px-4 py-2 bg-green-900 hover:bg-green-600 text-white font-medium rounded-lg transition">
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Events"
          value={analytics?.totalEvents}
          icon={BarChart3}
        />
        <StatCard
          title="Unique Visitors"
          value={analytics?.uniqueVisitors}
          icon={Users}
        />
        <StatCard
          title="Page Views"
          value={analytics?.totalEvents} // Using total events as page views for now
          icon={Eye}
        />
        <StatCard
          title="Avg. Daily Events"
          value={avgDailyEvents}
          icon={Calendar}
        />
      </div>

      {/* Event types breakdown */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Event Types</h3>
        </div>
        <div className="px-4 py-5 sm:p-6">
          {analytics?.eventTypes?.length > 0 ? (
            <div className="space-y-4">
              {analytics.eventTypes.map((eventType) => (
                <div key={eventType._id} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900 capitalize">
                    {eventType._id}
                  </span>
                  <span className="text-sm text-gray-500">
                    {eventType.count} events
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No events yet</h3>
              <p className="mt-1 text-sm text-gray-500">
                Start tracking events on your website to see analytics here.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Daily events chart placeholder */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Daily Events</h3>
        </div>
        <div className="px-4 py-5 sm:p-6">
          <div className="text-center py-12">
            <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Chart coming soon</h3>
            <p className="mt-1 text-sm text-gray-500">
              Interactive charts will be implemented in the next update.
            </p>
          </div>
        </div>
      </div>

      {/* Tracking code section */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Tracking Code</h3>
        </div>
        <div className="px-4 py-5 sm:p-6">
          <p className="text-sm text-gray-600 mb-4">
            Add this code to your website to start tracking events:
          </p>
          <div className="bg-gray-100 p-4 rounded-md">
            <code className="text-sm text-gray-800">
              {`<script>
  (function() {
    const script = document.createElement('script');
    script.src = 'http://localhost:8000/tracking.js';
    script.setAttribute('data-api-key', '${currentSite.apiKey}');
    document.head.appendChild(script);
  })();
</script>`}
            </code>
          </div>
          <p className="mt-4 text-sm text-gray-500">
            Place this code in the head section of your website.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Analytics;