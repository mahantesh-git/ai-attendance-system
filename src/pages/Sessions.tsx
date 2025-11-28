import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { ArrowLeft, Calendar, Plus } from 'lucide-react';
import { format } from 'date-fns';

interface Session {
  id: string;
  name: string;
  session_date: string;
  start_time: string;
  end_time: string;
  created_at: string;
}

const Sessions = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    loadSessions();
  }, [user]);

  const loadSessions = async () => {
    if (!user) return;

    try {
      // Check if user is admin
      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role, organization_id')
        .eq('user_id', user.id)
        .single();

      if (!roleData) return;

      setIsAdmin(roleData.role === 'admin');

      // Load sessions using RPC function
      const { data, error } = await supabase.rpc('get_org_sessions');

      if (error) throw error;

      setSessions(data as any);
    } catch (error) {
      console.error('Error loading sessions:', error);
      toast.error('Failed to load sessions');
    } finally {
      setLoading(false);
    }
  };

  const getSessionStatus = (sessionDate: string, endTime: string) => {
    const now = new Date();
    const sessionDateTime = new Date(`${sessionDate}T${endTime}`);
    const sessionStartDate = new Date(sessionDate);

    if (sessionStartDate.toDateString() === now.toDateString()) {
      return 'today';
    } else if (sessionDateTime < now) {
      return 'past';
    } else {
      return 'upcoming';
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-4 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-3xl font-bold">Attendance Sessions</h1>
          </div>
          {isAdmin && (
            <Link to="/sessions/create">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create Session
              </Button>
            </Link>
          )}
        </div>

        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle>All Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            {sessions.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Calendar className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p>No sessions found. Create your first session to get started.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Session Name</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sessions.map((session) => {
                      const status = getSessionStatus(session.session_date, session.end_time);
                      return (
                        <TableRow key={session.id}>
                          <TableCell className="font-medium">{session.name}</TableCell>
                          <TableCell>
                            {format(new Date(session.session_date), 'MMM dd, yyyy')}
                          </TableCell>
                          <TableCell>
                            {session.start_time} - {session.end_time}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                status === 'today'
                                  ? 'default'
                                  : status === 'upcoming'
                                    ? 'secondary'
                                    : 'outline'
                              }
                            >
                              {status === 'today' ? 'Today' : status === 'upcoming' ? 'Upcoming' : 'Past'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Sessions;
