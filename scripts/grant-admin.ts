// Gives a user the admin role by setting the `admin: true` custom claim.
// Usage: npm run grant-admin -- you@example.com
// The user must sign out and sign in again before the role applies.
import { auth } from '../src/server/firebase';

const email = process.argv[2];
if (!email || !email.includes('@')) {
  console.error('Usage: npm run grant-admin -- you@example.com');
  process.exit(1);
}

const user = await auth.getUserByEmail(email);
await auth.setCustomUserClaims(user.uid, { ...(user.customClaims || {}), admin: true });
console.log(`${email} is now an admin. They need to sign out and sign in again.`);
process.exit(0);
