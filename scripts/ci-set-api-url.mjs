// CI only: points the built app at the hosted API, from EXPO_PUBLIC_API_BASE_URL.
// Local development keeps the value already in app.json.
import { readFileSync, writeFileSync } from 'node:fs';

const url = process.env.EXPO_PUBLIC_API_BASE_URL;
if (!url) {
  console.log('EXPO_PUBLIC_API_BASE_URL not set; leaving app.json as it is.');
  process.exit(0);
}

const app = JSON.parse(readFileSync('app.json', 'utf8'));
app.expo.extra = { ...(app.expo.extra || {}), apiUrl: url.replace(/\/$/, '') };
writeFileSync('app.json', JSON.stringify(app, null, 2) + '\n');
console.log(`API URL set to ${app.expo.extra.apiUrl}`);
