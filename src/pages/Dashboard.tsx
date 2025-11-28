import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { Users, Calendar, BarChart3, Settings, Fingerprint, LogOut, UserPlus } from 'lucide-react';

interface Organization {
  id: string;
  name: string;
  subdomain: string;
}

interface Stats {
  totalMembers: number;
  activeSessions: number;
  todayAttendance: number;
}

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [stats, setStats] = useState<Stats>({ totalMembers: 0, activeSessions: 0, todayAttendance: 0 });
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const loadDashboard = async () => {
      if (!user) return;

      try {
        // Get user's organization and role
        const { data: roleData, error: roleError } = await supabase
          .from('user_roles')
          .select(`
            role,
            organization:organizations(*)
          `)
          .eq('user_id', user.id)
          .single();

        if (roleError || !roleData) {
          toast.error('No organization found. Please create or join an organization.');
          navigate('/register-org');
          return;
        }

        setIsAdmin(roleData.role === 'admin');
        setOrganization(roleData.organization as any);

        // Load stats
        const orgId = (roleData.organization as any).id;

        const [membersResult, sessionsResult, attendanceResult] = await Promise.all([
          supabase.from('organization_members').select('id', { count: 'exact', head: true }).eq('organization_id', orgId).eq('is_active', true),
          supabase.from('attendance_sessions').select('id', { count: 'exact', head: true }).eq('organization_id', orgId).gte('session_date', new Date().toISOString().split('T')[0]),
          supabase.from('attendance_records').select('id', { count: 'exact', head: true }).eq('session_id', (await supabase.from('attendance_sessions').select('id').eq('organization_id', orgId).eq('session_date', new Date().toISOString().split('T')[0]).maybeSingle())?.data?.id ?? ''),
        ]);

        setStats({
          totalMembers: membersResult.count || 0,
          activeSessions: sessionsResult.count || 0,
          todayAttendance: attendanceResult.count || 0,
        });
      } catch (error) {
        console.error('Error loading dashboard:', error);
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [user, navigate]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card shadow-soft">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <Fingerprint className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-xl font-bold">{organization?.name}</h1>
              <p className="text-xs text-muted-foreground">{organization?.subdomain}.attendpro.app</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:block text-sm text-muted-foreground">{user?.email}</span>
            <Button variant="ghost" size="icon" onClick={signOut}>
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto p-4 sm:p-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-2">Welcome back!</h2>
          <p className="text-muted-foreground">Here's what's happening with your organization today.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-8">
          <StatCard
            icon={<Users className="h-6 w-6" />}
            title="Total Members"
            value={stats.totalMembers}
            description="Active members in your organization"
          />
          <StatCard
            icon={<Calendar className="h-6 w-6" />}
            title="Active Sessions"
            value={stats.activeSessions}
            description="Sessions scheduled for today"
          />
          <StatCard
            icon={<BarChart3 className="h-6 w-6" />}
            title="Today's Attendance"
            value={stats.todayAttendance}
            description="Attendance records marked today"
          />
        </div>

        {/* Quick Actions */}
        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Manage your organization efficiently</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link to="/members">
              <Button variant="outline" className="w-full h-auto flex flex-col items-center gap-2 p-6">
                <Users className="h-8 w-8 text-primary" />
                <span className="font-medium">View Members</span>
              </Button>
            </Link>
            {isAdmin && (
              <Link to="/members/add">
                <Button variant="outline" className="w-full h-auto flex flex-col items-center gap-2 p-6">
                  <UserPlus className="h-8 w-8 text-primary" />
                  <span className="font-medium">Add Member</span>
                </Button>
              </Link>
            )}
            <Link to="/attendance">
              <Button variant="outline" className="w-full h-auto flex flex-col items-center gap-2 p-6">
                <Fingerprint className="h-8 w-8 text-primary" />
                <span className="font-medium">Mark Attendance</span>
              </Button>
            </Link>
            <Link to="/sessions">
              <Button variant="outline" className="w-full h-auto flex flex-col items-center gap-2 p-6">
                <Calendar className="h-8 w-8 text-primary" />
                <span className="font-medium">View Sessions</span>
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const StatCard = ({ icon, title, value, description }: { icon: React.ReactNode; title: string; value: number; description: string }) => (
  <Card className="shadow-soft hover:shadow-medium transition-shadow">
    <CardHeader className="flex flex-row items-center justify-between pb-2">
      <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      <div className="text-primary">{icon}</div>
    </CardHeader>
    <CardContent>
      <div className="text-3xl font-bold mb-1">{value}</div>
      <p className="text-xs text-muted-foreground">{description}</p>
    </CardContent>
  </Card>
);

export default Dashboard;
