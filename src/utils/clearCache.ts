/**
 * Utility to clear all local storage and force data refresh from cloud
 */
export const clearAllCache = () => {
  // Clear localStorage
  localStorage.clear();
  
  // Clear sessionStorage
  sessionStorage.clear();
  
  // Clear cookies (optional, but good for a clean slate)
  document.cookie.split(";").forEach((c) => {
    document.cookie = c
      .replace(/^ +/, "")
      .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
  });
  
  console.log('All cache cleared! Reloading...');
  
  // Reload the page
  window.location.href = '/login';
};

// Add a global function to call from console
if (typeof window !== 'undefined') {
  (window as any).clearAllCache = clearAllCache;
}
