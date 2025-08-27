import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../contexts/SiteContext';
import { useAuth } from '../contexts/AuthContext';
import { 
  Globe, 
  Plus, 
  BarChart3, 
  Users, 
  Activity,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { sites, fetchSites } = useSite();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalSites: 0,
    totalEvents: 0,
    uniqueVisitors: 0,
    eventsToday: 0
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        await fetchSites();
        
        // Fetch analytics data for all sites
        let totalEvents = 0;
        let uniqueVisitors = 0;
        
        // For each site, fetch analytics
        for (const site of sites) {
          try {
            const response = await axios.get(`/api/v1/events/sites/${site._id}/analytics?days=1`, {
              withCredentials: true
            });
            
            if (response.data.data?.summary) {
              totalEvents += response.data.data.summary.totalEvents || 0;
              uniqueVisitors += response.data.data.summary.uniqueVisitors || 0;
            }
          } catch (error) {
            console.error(`Failed to fetch analytics for site ${site._id}:`, error);
          }
        }
        
        setStats({
          totalSites: sites?.length || 0,
          totalEvents,
          uniqueVisitors,
          eventsToday: totalEvents // Using total events as today's events for now
        });
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    if (sites) {
      loadData();
    }
  }, [sites, fetchSites]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const StatCard = ({ title, value, icon: Icon, trend, trendValue, color = 'blue' }) => {
    const colorClasses = {
      blue: 'from-blue-500 to-blue-600',
      green: 'from-green-500 to-green-600',
      purple: 'from-purple-500 to-purple-600',
      orange: 'from-orange-500 to-orange-600'
    };

    return (
      <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow group">
        <div className="flex items-center">
          <div className={`flex-shrink-0 p-3 rounded-xl bg-gradient-to-br ${colorClasses[color]} text-white`}>
            <Icon className="h-6 w-6" />
          </div>
          <div className="ml-4 flex-1">
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <div className="flex items-baseline">
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              {trend && (
                <div className={`ml-2 flex items-center text-sm font-medium ${
                  trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {trend === 'up' ? 
                    <ArrowUp className="h-3 w-3 mr-1" /> : 
                    <ArrowDown className="h-3 w-3 mr-1" />
                  }
                  {trendValue}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.username}!
          </h1>
          <p className="mt-2 text-gray-600">
            Here's what's happening with your analytics today
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-500">Live data</span>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Sites"
          value={stats.totalSites}
          icon={Globe}
          trend="up"
          trendValue="12%"
          color="blue"
        />
        <StatCard
          title="Total Events"
          value={stats.totalEvents.toLocaleString()}
          icon={BarChart3}
          trend="up"
          trendValue="8%"
          color="purple"
        />
        <StatCard
          title="Unique Visitors"
          value={stats.uniqueVisitors.toLocaleString()}
          icon={Users}
          trend="up"
          trendValue="15%"
          color="green"
        />
        <StatCard
          title="Events Today"
          value={stats.eventsToday}
          icon={Activity}
          trend="up"
          trendValue="5%"
          color="orange"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Websites Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Your Websites</h2>
            <Link
              to="/sites"
              className="inline-flex items-center px-4 py-2 bg-green-900 hover:bg-green-600 text-white font-medium rounded-lg transition"
            >
              <Plus className="h-4 w-4 mr-2" />
              <span>Add Website</span>
            </Link>
          </div>

          {(!sites || sites.length === 0) ? (
            <div className="text-center py-12">
              <Globe className="mx-auto h-16 w-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No websites yet</h3>
              <p className="text-gray-600 mb-6">
                Start tracking analytics by adding your first website
              </p>
              <Link
                to="/sites"
                className="inline-flex items-center px-4 py-2 bg-green-900 hover:bg-green-600 text-white font-medium rounded-lg transition"
              >
                <Plus className="h-4 w-4 mr-2" />
                <span>Add Your First Website</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {sites.slice(0, 3).map((site) => (
                <div key={site._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-900">{site.domain}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Link
                      to={`/analytics/${site._id}`}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      View Analytics
                    </Link>
                    <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
                    <Link
                      to="/sites"
                      className="text-gray-600 hover:text-gray-700 text-sm font-medium"
                    >
                      Manage
                    </Link>
                  </div>
                </div>
              ))}
              {sites.length > 3 && (
                <div className="text-center pt-4">
                  <Link
                    to="/sites"
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    View all {sites.length} websites →
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
          <div className="space-y-4">
            <Link
              to="/sites"
              className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg hover:from-blue-100 hover:to-blue-200 transition-all"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Plus className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Add Website</h3>
                  <p className="text-sm text-gray-600">Start tracking a new website</p>
                </div>
              </div>
              <div className="text-blue-600">
                <ArrowUp className="h-4 w-4 transform rotate-45" />
              </div>
            </Link>

            <Link
              to="/analytics"
              className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg hover:from-purple-100 hover:to-purple-200 transition-all"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <BarChart3 className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">View Analytics</h3>
                  <p className="text-sm text-gray-600">See detailed reports</p>
                </div>
              </div>
              <div className="text-purple-600">
                <ArrowUp className="h-4 w-4 transform rotate-45" />
              </div>
            </Link>

            <Link
              to="/settings"
              className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg hover:from-gray-100 hover:to-gray-200 transition-all"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <Eye className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Settings</h3>
                  <p className="text-sm text-gray-600">Configure your account</p>
                </div>
              </div>
              <div className="text-gray-600">
                <ArrowUp className="h-4 w-4 transform rotate-45" />
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Activity</h2>
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
              <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">New visitor on example.com</p>
                <p className="text-xs text-gray-500">2 minutes ago</p>
              </div>
              <div className="text-sm text-gray-600">+1</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;