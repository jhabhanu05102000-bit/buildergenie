// Utility functions for safely accessing browser APIs
// These functions check if we're in a browser environment before executing

export const isClient = typeof window !== 'undefined';

export const safeLocalStorage = {
  getItem: (key) => {
    if (!isClient) return null;
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.error('Error accessing localStorage:', error);
      return null;
    }
  },
  
  setItem: (key, value) => {
    if (!isClient) return false;
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (error) {
      console.error('Error setting localStorage:', error);
      return false;
    }
  },
  
  removeItem: (key) => {
    if (!isClient) return false;
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('Error removing from localStorage:', error);
      return false;
    }
  }
};

export const safeWindow = {
  location: isClient ? window.location : null,
  innerWidth: isClient ? window.innerWidth : 0,
  innerHeight: isClient ? window.innerHeight : 0
};

export const safeDocument = {
  body: isClient ? document.body : null,
  documentElement: isClient ? document.documentElement : null
};
