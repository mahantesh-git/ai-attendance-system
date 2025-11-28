import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const useAttendance = () => {
    const queryClient = useQueryClient();

    const fetchActiveSessions = async () => {
        const today = new Date().toISOString().split('T')[0];
        const { data, error } = await supabase
            .from('attendance_sessions')
            .select(`
        id,
        name,
        start_time,
        end_time,
        organization_id
      `)
            .eq('session_date', today)
            .order('start_time', { ascending: true });

        if (error) throw error;
        return data;
    };

    const { data: activeSessions, isLoading: loadingSessions } = useQuery({
        queryKey: ['active-sessions'],
        queryFn: fetchActiveSessions,
    });

    const markAttendanceMutation = useMutation({
        mutationFn: async ({ sessionId, userId, verificationData }: { sessionId: string, userId: string, verificationData: any }) => {
            const { data, error } = await supabase.functions.invoke('mark-attendance', {
                body: {
                    sessionId,
                    userId,
                    verificationData
                }
            });

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            toast.success('Attendance marked successfully!');
            queryClient.invalidateQueries({ queryKey: ['attendance-history'] });
        },
        onError: (error: any) => {
            console.error('Error marking attendance:', error);
            toast.error(error.message || 'Failed to mark attendance');
        }
    });

    return {
        activeSessions,
        loadingSessions,
        markAttendance: markAttendanceMutation.mutateAsync,
        isMarking: markAttendanceMutation.isPending
    };
};
