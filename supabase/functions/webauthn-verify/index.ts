import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import {
    generateAuthenticationOptions,
    verifyAuthenticationResponse,
} from 'https://esm.sh/@simplewebauthn/server@9.0.3'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function safeBase64UrlDecode(str: string) {
    // Add padding if needed
    let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
        base64 += '=';
    }
    return atob(base64);
}

function base64UrlToUint8Array(base64Url: string): Uint8Array {
    const binary = safeBase64UrlDecode(base64Url);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}

serve(async (req: Request) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabase = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        const { action, response, challenge } = await req.json()

        // Get user from auth header
        const authHeader = req.headers.get('Authorization')
        if (!authHeader) throw new Error('Missing authorization header')

        const { data: { user }, error: authError } = await supabase.auth.getUser(authHeader.replace('Bearer ', ''))
        if (authError || !user) throw new Error('Unauthorized')

        const rpID = Deno.env.get('WEBAUTHN_RP_ID') || 'localhost';
        const expectedOrigin = Deno.env.get('WEBAUTHN_ORIGIN') || 'http://localhost:5173';

        if (action === 'generate-options') {
            // Get user's credentials
            const { data: userCredentials } = await supabase
                .from('webauthn_credentials')
                .select('credential_id')
                .eq('user_id', user.id)

            const options = await generateAuthenticationOptions({
                rpID,
                allowCredentials: userCredentials?.map((cred: any) => ({
                    id: cred.credential_id,
                    type: 'public-key',
                    transports: ['internal'],
                })),
                userVerification: 'preferred',
            })

            return new Response(
                JSON.stringify(options),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        if (action === 'verify-authentication') {
            // Find credential in DB
            const { data: credential } = await supabase
                .from('webauthn_credentials')
        },
    })

if (verification.verified) {
    const { authenticationInfo } = verification

    // Update counter
    await supabase
        .from('webauthn_credentials')
        .update({
            counter: authenticationInfo.newCounter,
            last_used_at: new Date().toISOString()
        })
        .eq('id', credential.id)

    return new Response(
        JSON.stringify({ verified: true, userId: user.id }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
}

return new Response(
    JSON.stringify({ verified: false }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
)
        }

throw new Error('Invalid action')
    } catch (error: any) {
    console.error('Error in webauthn-verify:', error);
    return new Response(
        JSON.stringify({ error: error.message }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
}
})
