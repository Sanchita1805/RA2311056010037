// src/auth.js
// Use your actual credentials from registration
const AUTH_CONFIG = {
  email: "sm2288@srmist.edu.in",      // Replace with your email
  name: "Sanchita Maharana",                 // Replace with your name
  rollNo: "RA2311056010037",           // Replace with your roll number
  accessCode: "QkbpxH",    // Replace with your access code
  clientID: "1fb1169a-1eed-41c2-a5af-62b8e2f033ed",        // Replace with your client ID
  clientSecret: "hggaCWTAcapHMyNb" // Replace with your client secret
};

let cachedToken = null;
let tokenExpiry = null;

export async function getAuthToken() {
  // Return cached token if still valid (within 55 minutes)
  if (cachedToken && tokenExpiry && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  try {
    const response = await fetch('http://20.207.122.201/evaluation-service/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(AUTH_CONFIG)
    });

    if (!response.ok) {
      throw new Error(`Auth failed: ${response.status}`);
    }

    const data = await response.json();
    cachedToken = data.access_token;
    // Tokens typically expire in 1 hour, set expiry to 55 minutes
    tokenExpiry = Date.now() + 55 * 60 * 1000;
    
    console.log('✅ Authentication successful');
    return cachedToken;
  } catch (error) {
    console.error('❌ Authentication failed:', error.message);
    return null;
  }
}