export interface IOtpService {
  generateOtp(key: string): Promise<string>;
  verifyOtp(key: string, code: string): Promise<boolean>;
}

export class MockOtpService implements IOtpService {
  // Simulates sending an OTP. In a real system, this would send an SMS or email.
  async generateOtp(key: string): Promise<string> {
    console.log(`[MockOtpService] Generating OTP for ${key}: 123456`);
    return '123456'; // Fixed OTP for simple testing
  }

  async verifyOtp(key: string, code: string): Promise<boolean> {
    console.log(`[MockOtpService] Verifying OTP for ${key}. Input: ${code}`);
    return code === '123456';
  }
}

export const otpService = new MockOtpService();
