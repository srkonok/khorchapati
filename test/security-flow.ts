import axios from 'axios';
import { wrapper } from 'axios-cookiejar-support';
import { CookieJar } from 'tough-cookie';

const jar = new CookieJar();
const client = wrapper(axios.create({ 
  baseURL: 'http://localhost:3000', 
  jar, 
  withCredentials: true,
  validateStatus: () => true // Don't throw on 4xx/5xx
}));

async function runTest() {
  const mobile = '01711223344';
  console.log('🚀 Starting Khorchapati Security Test Flow...');

  // 1. Request OTP
  console.log('\nStep 1: Requesting OTP for', mobile);
  const reqOtp = await client.post('/auth/send-otp', { mobile });
  console.log('Response:', reqOtp.data);

  // 2. Verify OTP
  const otp = '123456'; // Default for DEV
  console.log('\nStep 2: Verifying OTP:', otp);
  const verifyOtp = await client.post('/auth/verify-otp', { identifier: mobile, otp });
  console.log('Response:', verifyOtp.data);
  
  const accessToken = verifyOtp.data.data.access_token;
  const refreshTokenCookie = (await jar.getCookies('http://localhost:3000')).find(c => c.key === 'refresh_token')?.value;

  console.log('✅ Access Token Received (Short-lived)');
  console.log('✅ Refresh Token Cookie Set (httpOnly):', refreshTokenCookie ? 'Yes' : 'No');

  if (!accessToken) {
    console.error('❌ Failed to get access token');
    return;
  }

  // 3. Access Protected Route
  console.log('\nStep 3: Accessing /auth/me with Access Token');
  const me = await client.get('/auth/me', {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  console.log('Response:', me.data.success ? 'Success! (Profile returned)' : 'Failed');

  // 4. Refresh Token (Rotation)
  console.log('\nStep 4: Refreshing Token (Rotation)');
  const refresh1 = await client.post('/auth/refresh');
  console.log('Response:', refresh1.data);
  
  const newAccessToken = refresh1.data.data.access_token;
  const newRefreshTokenCookie = (await jar.getCookies('http://localhost:3000')).find(c => c.key === 'refresh_token')?.value;

  console.log('✅ New Access Token Received');
  console.log('✅ Refresh Token Rotated:', newRefreshTokenCookie !== refreshTokenCookie ? 'Yes' : 'No');

  // 5. Theft Detection (Reuse old refresh token)
  console.log('\nStep 5: Testing Theft Detection (Reuse old refresh token)');
  
  // Manually set the old cookie back to simulate reuse
  await jar.setCookie(`refresh_token=${refreshTokenCookie}`, 'http://localhost:3000');
  
  const reuseAttempt = await client.post('/auth/refresh');
  console.log('Response (Expected 401 Security Alert):', reuseAttempt.status, reuseAttempt.data.message);

  if (reuseAttempt.status === 401 && reuseAttempt.data.message.includes('Security alert')) {
    console.log('🛡️  Theft Detection WORKING: Account was locked/tokens revoked on reuse attempt.');
  } else {
    console.log('⚠️  Theft Detection FAILED or behaved unexpectedly.');
  }

  // 6. Verify full revocation
  console.log('\nStep 6: Verifying Full Revocation (Try using the newest token after reuse detected)');
  await jar.setCookie(`refresh_token=${newRefreshTokenCookie}`, 'http://localhost:3000');
  const postReuseRefresh = await client.post('/auth/refresh');
  console.log('Response (Expected 401 - Session family revoked):', postReuseRefresh.status);
  
  if (postReuseRefresh.status === 401) {
    console.log('✅ Success: Entire session family was revoked upon suspicious activity.');
  }

  console.log('\n🏁 Security Test Flow Complete.');
}

runTest().catch(console.error);
