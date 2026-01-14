// Get today's date in YYYY-MM-DD format
export function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Get CapacitorHttp from @capacitor/core
// This is only used in Capacitor (Android/iOS) to bypass CORS
async function getCapacitorHttp() {
  if (typeof window === 'undefined' || !window.Capacitor) {
    return null;
  }
  
  try {
    // CapacitorHttp is built into @capacitor/core in Capacitor 5+
    const { CapacitorHttp } = await import(/* @vite-ignore */ '@capacitor/core');
    return CapacitorHttp;
  } catch (e) {
    console.warn('Could not load CapacitorHttp:', e);
    return null;
  }
}

// Get proxy server URL for web development
function getProxyUrl() {
  return 'http://localhost:3001';
}

// Helper function to add timeout to a promise
function withTimeout(promise, timeoutMs, errorMessage) {
  return Promise.race([
    promise,
    new Promise((_, reject) => 
      setTimeout(() => reject(new Error(errorMessage)), timeoutMs)
    )
  ]);
}

// Fetch today's Wordle word from NY Times API
export async function fetchTodayWord() {
  const date = getTodayDate();
  const isCapacitor = window.Capacitor !== undefined;
  const apiUrl = `https://www.nytimes.com/svc/wordle/v2/${date}.json`;

  let data;

  if (isCapacitor) {
    // On Android, WebView enforces CORS, so we need to use a CORS proxy
    // Try multiple CORS proxy services as fallback
    const corsProxies = [
      `https://api.allorigins.win/get?url=${encodeURIComponent(apiUrl)}`,
      `https://corsproxy.io/?${encodeURIComponent(apiUrl)}`,
      `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(apiUrl)}`
    ];
    
    let lastError = null;
    
    for (const proxyUrl of corsProxies) {
      try {
        console.log('Trying CORS proxy:', proxyUrl);
        
        const response = await withTimeout(
          fetch(proxyUrl),
          10000, // 10 second timeout per attempt
          'Request timed out'
        );

        if (!response.ok) {
          throw new Error(`Proxy returned: ${response.status}`);
        }

        const proxyData = await response.json();
        
        // Handle different proxy response formats
        if (proxyData.contents) {
          // allorigins.win format
          data = JSON.parse(proxyData.contents);
        } else if (proxyData.body) {
          // Some proxies use 'body'
          data = typeof proxyData.body === 'string' ? JSON.parse(proxyData.body) : proxyData.body;
        } else if (proxyData.data) {
          // Some proxies use 'data'
          data = typeof proxyData.data === 'string' ? JSON.parse(proxyData.data) : proxyData.data;
        } else if (proxyData.solution) {
          // Direct response (codetabs format)
          data = proxyData;
        } else {
          throw new Error('Unknown proxy response format');
        }
        
        console.log('CORS proxy request successful');
        break; // Success, exit loop
      } catch (error) {
        console.error('CORS proxy attempt failed:', {
          proxy: proxyUrl,
          error: error.message,
          stack: error.stack
        });
        lastError = error;
        continue; // Try next proxy
      }
    }
    
    if (!data) {
      throw new Error(`All CORS proxies failed. Last error: ${lastError?.message || 'Unknown error'}`);
    }
  } else {
    // Use proxy server for web development
    let proxyUrl = `/api/wordle/${date}`;
    let response;
    
    try {
      response = await fetch(proxyUrl);
    } catch (fetchErr) {
      // If Vite proxy fails, try direct proxy server
      console.warn("Vite proxy failed, trying direct proxy...", fetchErr);
      const proxyBase = getProxyUrl();
      proxyUrl = `${proxyBase}/api/wordle/${date}`;
      
      try {
        response = await fetch(proxyUrl);
      } catch (directErr) {
        throw new Error(`Failed to connect to proxy server. Make sure the proxy is running: pnpm run proxy. Error: ${directErr.message}`);
      }
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch today's word: ${response.status}`);
    }

    data = await response.json();
  }

  if (!data || !data.solution) {
    throw new Error("Invalid response from API: missing solution field");
  }

  return data.solution.toUpperCase();
}

