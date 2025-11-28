import { useState } from 'react';
import { startRegistration, startAuthentication } from '@simplewebauthn/browser';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const useWebAuthn = () => {
  const [loading, setLoading] = useState(false);

  const register = async (userId: string) => {
    setLoading(true);
    try {
      // 1. Get registration options from backend
      const { data: options, error: optionsError } = await supabase.functions.invoke('webauthn-register', {
        body: { action: 'generate-options', userId },
      });

      if (optionsError) throw new Error(optionsError.message);

      // 2. Pass options to browser for authenticator interaction
      let attResp;
      try {
        attResp = await startRegistration(options);
      } catch (error: any) {
        if (error.name === 'InvalidStateError') {
          throw new Error('Authenticator was probably already registered by this user');
        }
        throw error;
      }

      // 3. Send response to backend for verification
      const { data: verification, error: verifyError } = await supabase.functions.invoke('webauthn-register', {
        body: { action: 'verify-registration', userId, response: attResp },
      });

      if (verifyError) throw new Error(verifyError.message);

      if (verification && verification.verified) {
        toast.success('Fingerprint registered successfully!');
        return verification;
      } else {
        throw new Error('Registration verification failed');
      }
    } catch (error: any) {
      console.error('WebAuthn registration error:', error);
      toast.error(error.message || 'Failed to register fingerprint');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const authenticate = async () => {
    setLoading(true);
    try {
      // 1. Get authentication options from backend
      const { data: options, error: optionsError } = await supabase.functions.invoke('webauthn-verify', {
        body: { action: 'generate-options' },
      });

      if (optionsError) throw new Error(optionsError.message);

      // 2. Pass options to browser
      let asseResp;
      try {
        asseResp = await startAuthentication(options);
      } catch (error) {
        throw error;
      }

      // 3. Verify response with backend
      const { data: verification, error: verifyError } = await supabase.functions.invoke('webauthn-verify', {
        body: { action: 'verify-authentication', response: asseResp },
      });

      if (verifyError) throw new Error(verifyError.message);

      if (verification && verification.verified) {
        return verification;
      } else {
        throw new Error('Authentication verification failed');
      }
    } catch (error: any) {
      console.error('WebAuthn authentication error:', error);
      toast.error(error.message || 'Authentication failed');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    register,
    authenticate,
    loading,
  };
};
