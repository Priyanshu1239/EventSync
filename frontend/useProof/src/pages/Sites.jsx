import React, { useEffect, useState } from 'react';
import { useSite } from '../contexts/SiteContext';
import { Plus, Globe, Copy, RefreshCw, Edit3, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const Sites = () => {
  const { sites, loading, fetchSites, createSite, updateSite, deleteSite, regenerateApiKey } = useSite();
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('create'); // 'create' or 'edit'
  const [currentSite, setCurrentSite] = useState(null);
  const [formData, setFormData] = useState({ domain: '' });
  const [processing, setProcessing] = useState(false);
  const [regeneratingKeys, setRegeneratingKeys] = useState({});

  useEffect(() => {
    fetchSites();
  }, []);

  const validateDomain = (domain) => {
    // Basic domain validation - can be enhanced as needed
    const domainRegex = /^(?!:\/\/)([a-zA-Z0-9-_]+\.)*[a-zA-Z0-9][a-zA-Z0-9-_]+\.[a-zA-Z]{2,11}?$/;
    return domainRegex.test(domain);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateDomain(formData.domain)) {
      toast.error('Please enter a valid domain name');
      return;
    }
    
    setProcessing(true);
    
    try {
      if (modalType === 'create') {
        await createSite(formData.domain);
        toast.success('Website added successfully');
      } else {
        await updateSite(currentSite._id, formData.domain);
        toast.success('Website updated successfully');
      }
      
      setFormData({ domain: '' });
      setShowModal(false);
      setCurrentSite(null);
    } catch (error) {
      // Error handled in context, but we can add a generic message
      toast.error('An error occurred. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDelete = async (siteId) => {
    if (window.confirm('Are you sure you want to delete this site? This action cannot be undone.')) {
      try {
        await deleteSite(siteId);
        toast.success('Website deleted successfully');
      } catch (error) {
        // Error handled in context
      }
    }
  };

  const handleRegenerateApiKey = async (siteId) => {
    setRegeneratingKeys(prev => ({ ...prev, [siteId]: true }));
    
    try {
      await regenerateApiKey(siteId);
      toast.success('API key regenerated successfully');
    } catch (error) {
      // Error handled in context
    } finally {
      setRegeneratingKeys(prev => ({ ...prev, [siteId]: false }));
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('API key copied to clipboard');
  };

  const openModal = (type, site = null) => {
    setModalType(type);
    setCurrentSite(site);
    setFormData({ domain: site ? site.domain : '' });
    setShowModal(true);
  };

  const Modal = () => (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
          {modalType === 'create' ? 'Add New Website' : 'Edit Website'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <input
              type="text"
              required
              value={formData.domain}
              onChange={(e) => setFormData({ domain: e.target.value })}
              placeholder="example.com"
              className="w-full bg-gray-100 text-gray-700 placeholder-gray-400 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-300 transition"
            />
          </div>
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => {
                setShowModal(false);
                setCurrentSite(null);
              }}
              className="flex-1 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
              disabled={processing}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-lg bg-green-900 hover:bg-green-600 text-white font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={processing}
            >
              {processing ? 'Processing...' : modalType === 'create' ? 'Add Website' : 'Update Website'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Website Management</h1>
          <p className="mt-1 text-sm text-gray-600">
            Add and manage websites to track analytics
          </p>
        </div>
        <button
          onClick={() => openModal('create')}
          className="inline-flex items-center px-4 py-2 bg-green-900 hover:bg-green-600 text-white font-medium rounded-lg transition"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Website
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : !sites || sites.length === 0 ? (
        <div className="text-center py-12">
          <Globe className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No websites yet</h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by adding your first website to track analytics.
          </p>
          <div className="mt-6">
            <button
              onClick={() => openModal('create')}
              className="inline-flex items-center px-4 py-2 bg-green-900 hover:bg-green-600 text-white font-medium rounded-lg transition"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Website
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Domain
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  API Key
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sites.map((site) => (
                <tr key={site._id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {site.domain}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center space-x-2">
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {site.apiKey.substring(0, 8)}...
                      </code>
                      <button
                        onClick={() => copyToClipboard(site.apiKey)}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                        aria-label="Copy API key"
                        title="Copy API key"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleRegenerateApiKey(site._id)}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                        aria-label="Regenerate API key"
                        title="Regenerate API key"
                        disabled={regeneratingKeys[site._id]}
                      >
                        {regeneratingKeys[site._id] ? (
                          <RefreshCw className="h-4 w-4 animate-spin" />
                        ) : (
                          <RefreshCw className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(site.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button
                      onClick={() => openModal('edit', site)}
                      className="text-blue-600 hover:text-blue-900 transition-colors"
                      aria-label="Edit website"
                      title="Edit website"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(site._id)}
                      className="text-red-600 hover:text-red-900 transition-colors"
                      aria-label="Delete website"
                      title="Delete website"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && <Modal />}
    </div>
  );
};

export default Sites;