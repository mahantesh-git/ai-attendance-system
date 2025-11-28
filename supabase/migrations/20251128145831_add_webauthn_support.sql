-- Add WebAuthn support to the database
-- This migration adds tables and fields for fingerprint authentication

-- Create webauthn_credentials table
CREATE TABLE IF NOT EXISTS public.webauthn_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  credential_id TEXT NOT NULL UNIQUE,
  public_key TEXT NOT NULL,
  counter BIGINT NOT NULL DEFAULT 0,
  transports TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_used_at TIMESTAMPTZ,
  UNIQUE(user_id, credential_id)
);

-- Enable RLS on webauthn_credentials
ALTER TABLE public.webauthn_credentials ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can only view their own credentials
CREATE POLICY "Users can view their own webauthn credentials"
  ON public.webauthn_credentials FOR SELECT
  USING (auth.uid() = user_id);

-- RLS Policy: Users can insert their own credentials
CREATE POLICY "Users can insert their own webauthn credentials"
  ON public.webauthn_credentials FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- RLS Policy: Users can update their own credentials
CREATE POLICY "Users can update their own webauthn credentials"
  ON public.webauthn_credentials FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policy: Users can delete their own credentials
CREATE POLICY "Users can delete their own webauthn credentials"
  ON public.webauthn_credentials FOR DELETE
  USING (auth.uid() = user_id);

-- Add biometric fields to organization_members table
ALTER TABLE public.organization_members
ADD COLUMN IF NOT EXISTS biometric_preference TEXT DEFAULT 'fingerprint' CHECK (biometric_preference IN ('fingerprint', 'face')),
ADD COLUMN IF NOT EXISTS last_fingerprint_enrollment TIMESTAMPTZ;

-- Create index for faster credential lookups
CREATE INDEX IF NOT EXISTS idx_webauthn_credentials_user_id ON public.webauthn_credentials(user_id);
CREATE INDEX IF NOT EXISTS idx_webauthn_credentials_credential_id ON public.webauthn_credentials(credential_id);

-- Create index for organization members biometric preference
CREATE INDEX IF NOT EXISTS idx_organization_members_biometric ON public.organization_members(biometric_preference);

-- Function to update last_used_at on credential use
CREATE OR REPLACE FUNCTION public.update_webauthn_last_used()
RETURNS TRIGGER
LANGUAGE PLPGSQL
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.last_used_at = now();
  RETURN NEW;
END;
$$;

-- Trigger to update last_used_at when counter is updated
CREATE TRIGGER update_webauthn_credential_last_used
  BEFORE UPDATE OF counter ON public.webauthn_credentials
  FOR EACH ROW
  WHEN (NEW.counter > OLD.counter)
  EXECUTE FUNCTION public.update_webauthn_last_used();

-- Comment on table
COMMENT ON TABLE public.webauthn_credentials IS 'Stores WebAuthn credentials for fingerprint authentication';
COMMENT ON COLUMN public.webauthn_credentials.credential_id IS 'Base64-encoded credential ID from WebAuthn';
COMMENT ON COLUMN public.webauthn_credentials.public_key IS 'Base64-encoded public key from WebAuthn';
COMMENT ON COLUMN public.webauthn_credentials.counter IS 'Signature counter to prevent credential cloning';
COMMENT ON COLUMN public.webauthn_credentials.transports IS 'Supported transports (usb, nfc, ble, internal)';
