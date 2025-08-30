let isLoading = false;
let isLoaded = false;
const callbacks: (() => void)[] = [];

export const loadGoogleMapsAPI = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    // If already loaded, resolve immediately
    if (isLoaded && window.google?.maps) {
      resolve();
      return;
    }

    // If currently loading, add to callbacks
    if (isLoading) {
      callbacks.push(() => resolve());
      return;
    }

    isLoading = true;

    // Get API key from environment variable
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    
    if (!apiKey) {
      reject(new Error('Google Maps API key not found. Please set VITE_GOOGLE_MAPS_API_KEY in your .env file'));
      return;
    }

    // Create script element
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=geometry,places&callback=initMap`;
    script.async = true;
    script.defer = true;

    // Define callback function
    window.initMap = () => {
      console.log('Google Maps API loaded successfully');
      isLoaded = true;
      isLoading = false;
      
      // Resolve current promise
      resolve();
      
      // Resolve all pending callbacks
      callbacks.forEach(cb => cb());
      callbacks.length = 0;
    };

    // Handle errors
    script.onerror = () => {
      isLoading = false;
      const error = new Error('Failed to load Google Maps API');
      reject(error);
      
      // Reject all pending callbacks
      callbacks.length = 0;
    };

    // Add script to document
    document.head.appendChild(script);
  });
};

export const isGoogleMapsLoaded = (): boolean => {
  return isLoaded && !!window.google?.maps;
};

export const waitForGoogleMaps = async (timeout = 10000): Promise<void> => {
  const startTime = Date.now();
  
  while (!isGoogleMapsLoaded()) {
    if (Date.now() - startTime > timeout) {
      throw new Error('Timeout waiting for Google Maps to load');
    }
    
    // Try loading if not already in progress
    if (!isLoading && !isLoaded) {
      await loadGoogleMapsAPI();
    } else {
      // Wait a bit before checking again
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
};