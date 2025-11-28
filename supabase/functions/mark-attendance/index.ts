import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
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

        const { sessionId, userId, verificationData } = await req.json()

        // 1. Verify verification data (optional double-check if passed from client)
        if (!verificationData || !verificationData.verified) {
            throw new Error('Invalid verification data')
        }

        // 2. Get session details
        const { data: session, error: sessionError } = await supabase
            .from('attendance_sessions')
            .select('*')
            .eq('id', sessionId)
            .single()

        if (sessionError || !session) throw new Error('Session not found')

        // 3. Get member ID for the user in this organization
        const { data: member, error: memberError } = await supabase
            .from('organization_members')
            .select('id')
            .eq('user_id', userId)
            .eq('organization_id', session.organization_id)
            .single()

        if (memberError || !member) throw new Error('Member not found in organization')

        // 4. Check if already marked
        const { data: existing } = await supabase
            .from('attendance_records')
            .select('id')
            .eq('session_id', sessionId)
            .eq('member_id', member.id)
            .single()

        if (existing) {
            throw new Error('Attendance already marked for this session')
        }

        // 5. Mark attendance
        const { error: insertError } = await supabase
            .from('attendance_records')
            .insert({
                session_id: sessionId,
                member_id: member.id,
                status: 'present',
                marked_by: userId, // Self-marked
                notes: 'Verified via Fingerprint (WebAuthn)'
            })

        if (insertError) throw insertError

        return new Response(
            JSON.stringify({ success: true }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    } catch (error: any) {
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
})
