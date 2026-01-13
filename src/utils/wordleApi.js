// Get today's date in YYYY-MM-DD format
export function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Fetch today's Wordle word from NY Times API
export async function fetchTodayWord() {
  const date = getTodayDate();

  // Check if running in Capacitor (Android/iOS)
  const isCapacitor = window.Capacitor !== undefined;
  const isDevelopment = import.meta.env.DEV;

  let apiUrl;

  if (isCapacitor) {
    // Direct API call in Capacitor (should work on Android/iOS)
    apiUrl = `https://www.nytimes.com/svc/wordle/v2/${date}.json`;
  } else {
    // Use Vite proxy (which forwards to our proxy server) or direct proxy
    // Try Vite proxy first, then fallback to direct proxy
    apiUrl = `/api/wordle/${date}`;
  }

  let response;
  try {
    response = await fetch(apiUrl);
  } catch (fetchErr) {
    // If Vite proxy fails, try direct proxy server
    console.warn("Vite proxy failed, trying direct proxy...", fetchErr);
    apiUrl = `http://localhost:3001/api/wordle/${date}`;
    response = await fetch(apiUrl);
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch today's word: ${response.status}`);
  }

  const data = await response.json();

  if (!data || !data.solution) {
    throw new Error("Invalid response from API");
  }

  return data.solution.toUpperCase();
}

