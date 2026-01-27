const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

const TOKENS_PATH = path.join(__dirname, 'tokens.json');

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.REDIRECT_URI
);

// Load tokens from file if they exist
if (fs.existsSync(TOKENS_PATH)) {
  const tokens = JSON.parse(fs.readFileSync(TOKENS_PATH, 'utf8'));
  oauth2Client.setCredentials(tokens);
}

// Generate Auth URL
function getAuthUrl() {
  const scopes = [
    'https://www.googleapis.com/auth/tasks',
    'https://www.googleapis.com/auth/calendar'
  ];

  return oauth2Client.generateAuthUrl({
    access_type: 'offline', // Required to get refresh token
    scope: scopes,
    prompt: 'consent' // Force consent to ensure we get a refresh token
  });
}

// Handle Callback
async function handleCallback(code) {
  const { tokens } = await oauth2Client.getToken(code);
  oauth2Client.setCredentials(tokens);
  // Save tokens to file
  fs.writeFileSync(TOKENS_PATH, JSON.stringify(tokens));
  return tokens;
}

function getClient() {
    return oauth2Client;
}

module.exports = {
  getAuthUrl,
  handleCallback,
  getClient
};
