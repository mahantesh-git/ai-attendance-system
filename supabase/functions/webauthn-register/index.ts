import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import {
    generateRegistrationOptions,
    verifyRegistrationResponse,
} from 'https://esm.sh/@simplewebauthn/server@9.0.3'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function uint8ArrayToBase64Url(bytes: Uint8Array): string {
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

serve(async (req: Request) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const authHeader = req.headers.get('Authorization')

        const supabase = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_ANON_KEY') ?? '',
            {
                global: {
                    headers: authHeader ? { Authorization: authHeader } : {},
                },
            }
        )

        const { action, userId, response } = await req.json()

        const rpID = Deno.env.get('WEBAUTHN_RP_ID') || 'localhost';
        const expectedOrigin = Deno.env.get('WEBAUTHN_ORIGIN') || 'http://localhost:8080';

        if (action === 'generate-options') {
            const { data: userCredentials } = await supabase
                .from('webauthn_credentials')
                .select('credential_id')
                .eq('user_id', userId)

            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('User not authenticated')

            const options = await generateRegistrationOptions({
                rpName: 'AuthGuard Pro',
                rpID,
                userID: userId,
                userName: user.email || 'User',
                attestationType: 'none',
                excludeCredentials: userCredentials?.map((cred: any) => ({
                    id: cred.credential_id,
                    type: 'public-key',
                    transports: ['internal'],
                })),
                authenticatorSelection: {
                    residentKey: 'preferred',
                    userVerification: 'preferred',
                    authenticatorAttachment: 'platform',
                },
            })

            return new Response(
                JSON.stringify(options),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        if (action === 'verify-registration') {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('User not authenticated')

            const verification = await verifyRegistrationResponse({
                response,
                expectedChallenge: async (challenge) => true,
                expectedOrigin,
                expectedRPID: rpID,
            })

            if (verification.verified && verification.registrationInfo) {
                const { credentialID, credentialPublicKey, counter } = verification.registrationInfo

                const { error: dbError } = await supabase
                    .from('webauthn_credentials')
                    .insert({
                        user_id: userId,
                        credential_id: credentialID,
                        public_key: uint8ArrayToBase64Url(credentialPublicKey),
                        counter,
                        transports: response.response.transports || [],
                    })

                if (dbError) throw dbError

                return new Response(
                    JSON.stringify({ verified: true }),
                    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            }

            return new Response(
                JSON.stringify({ verified: false, error: 'Verification failed' }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        throw new Error('Invalid action')
    } catch (error: any) {
        console.error('Error in webauthn-register:', error);
        return new Response(
            JSON.stringify({ error: error.message, stack: error.stack }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
})
