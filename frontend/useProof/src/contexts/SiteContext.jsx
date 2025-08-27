import React, { createContext, useContext, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const SiteContext = createContext();

export const useSite = () => {
  const context = useContext(SiteContext);
  if (!context) {
    throw new Error('useSite must be used within a SiteProvider');
  }
  return context;
};

export const SiteProvider = ({ children }) => {
  const [sites, setSites] = useState([]);
  const [selectedSite, setSelectedSite] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchSites = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/v1/sites/', {
        withCredentials: true
      });
      setSites(response.data.data);
      return response.data.data;
    } catch (error) {
      toast.error('Failed to fetch sites');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const createSite = async (domain) => {
    try {
      const response = await axios.post('/api/v1/sites/', {
        domain
      }, {
        withCredentials: true
      });

      setSites(prev => [...prev, response.data.data]);
      toast.success('Site created successfully');
      return response.data.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create site');
      throw error;
    }
  };

  const updateSite = async (siteId, domain) => {
    try {
      const response = await axios.put(`/api/v1/sites/${siteId}`, {
        domain
      }, {
        withCredentials: true
      });

      setSites(prev => prev.map(site => 
        site._id === siteId ? response.data.data : site
      ));
      toast.success('Site updated successfully');
      return response.data.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update site');
      throw error;
    }
  };

  const deleteSite = async (siteId) => {
    try {
      await axios.delete(`/api/v1/sites/${siteId}`, {
        withCredentials: true
      });

      setSites(prev => prev.filter(site => site._id !== siteId));
      if (selectedSite?._id === siteId) {
        setSelectedSite(null);
      }
      toast.success('Site deleted successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete site');
      throw error;
    }
  };

  const regenerateApiKey = async (siteId) => {
    try {
      const response = await axios.post(`/api/v1/sites/${siteId}/regenerate-api-key`, {}, {
        withCredentials: true
      });

      setSites(prev => prev.map(site => 
        site._id === siteId ? response.data.data : site
      ));
      toast.success('API key regenerated successfully');
      return response.data.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to regenerate API key');
      throw error;
    }
  };

  const value = {
    sites,
    selectedSite,
    loading,
    setSelectedSite,
    fetchSites,
    createSite,
    updateSite,
    deleteSite,
    regenerateApiKey
  };

  return (
    <SiteContext.Provider value={value}>
      {children}
    </SiteContext.Provider>
  );
};
