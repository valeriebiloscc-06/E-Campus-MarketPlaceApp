/**
 * Custom Hook: useProfile
 * Manages user profile state and API interactions
 */

import { useState, useEffect } from 'react';
import { apiService } from '../services/api';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  avatar?: string;
}

export const useProfile = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch profile on mount
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    setError(null);
    const response = await apiService.getProfile();
    if (response.success && response.data) {
      setProfile(response.data);
    } else {
      setError(response.error || 'Failed to load profile');
    }
    setLoading(false);
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    setLoading(true);
    setError(null);
    const response = await apiService.updateProfile(data);
    if (response.success && response.data) {
      setProfile(response.data);
      return true;
    } else {
      setError(response.error || 'Failed to update profile');
      return false;
    }
  };

  return {
    profile,
    loading,
    error,
    updateProfile,
    loadProfile,
  };
};
