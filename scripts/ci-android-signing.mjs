// CI only: adds a release signing config to the generated android/app/build.gradle.
// Passwords are read by Gradle from environment variables, so they never appear in the file:
//   STICKER_RELEASE_STORE_FILE, STICKER_RELEASE_STORE_PASSWORD,
//   STICKER_RELEASE_KEY_ALIAS, STICKER_RELEASE_KEY_PASSWORD
import { readFileSync, writeFileSync } from 'node:fs';

const path = 'android/app/build.gradle';
let gradle = readFileSync(path, 'utf8');

if (gradle.includes('STICKER_RELEASE_STORE_FILE')) {
  console.log('Release signing already configured.');
  process.exit(0);
}

const releaseConfig = `signingConfigs {
        release {
            storeFile file(System.getenv("STICKER_RELEASE_STORE_FILE"))
            storePassword System.getenv("STICKER_RELEASE_STORE_PASSWORD")
            keyAlias System.getenv("STICKER_RELEASE_KEY_ALIAS")
            keyPassword System.getenv("STICKER_RELEASE_KEY_PASSWORD")
        }
`;
if (!gradle.includes('signingConfigs {')) throw new Error('signingConfigs block not found in build.gradle');
gradle = gradle.replace('signingConfigs {', releaseConfig);

// Point the release build type at the new config (the first `signingConfig signingConfigs.debug`
// after `release {` is the one inside buildTypes).
const releaseStart = gradle.indexOf('release {', gradle.indexOf('buildTypes {'));
const target = 'signingConfig signingConfigs.debug';
const at = gradle.indexOf(target, releaseStart);
if (releaseStart < 0 || at < 0) throw new Error('release build type not found in build.gradle');
gradle = gradle.slice(0, at) + 'signingConfig signingConfigs.release' + gradle.slice(at + target.length);

writeFileSync(path, gradle);
console.log('Release signing configured.');
