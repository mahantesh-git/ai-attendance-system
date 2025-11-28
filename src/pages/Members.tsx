import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { ArrowLeft, UserPlus, Trash2, Fingerprint, Loader2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useWebAuthn } from '@/hooks/useWebAuthn';

interface Member {
  id: string;
  user_id: string;
  employee_id: string | null;
  department: string | null;
  is_active: boolean;
  last_fingerprint_enrollment: string | null;
  profile: {
    full_name: string;
    email: string;
  };
}

const Members = () => {
  const { user } = useAuth();
  const { register, loading: registering } = useWebAuthn();
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [enrollingId, setEnrollingId] = useState<string | null>(null);

  useEffect(() => {
    loadMembers();
  }, [user]);

  const loadMembers = async () => {
    if (!user) return;

    try {
      // Check if user is admin
      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .single();

      if (roleData) {
        setIsAdmin(roleData.role === 'admin');
      }

      // Load members using RPC function to bypass RLS issues
      const { data, error } = await supabase.rpc('get_org_members');

      if (error) throw error;

      setMembers(data as any);
    } catch (error) {
      console.error('Error loading members:', error);
      toast.error('Failed to load members');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const { error } = await supabase
        .from('organization_members')
        .delete()
        .eq('id', deleteId);

      if (error) throw error;

      toast.success('Member removed successfully');
      setDeleteId(null);
      loadMembers();
    } catch (error) {
      console.error('Error deleting member:', error);
      toast.error('Failed to remove member');
    }
  };

  const handleEnroll = async (userId: string) => {
    setEnrollingId(userId);
    try {
      const result = await register(userId);
      if (result && result.verified) {
        toast.success('Fingerprint enrolled successfully!');
        // Update local state
        setMembers(members.map(m =>
          m.user_id === userId
            ? { ...m, last_fingerprint_enrollment: new Date().toISOString() }
            : m
        ));
      }
    } catch (error) {
      // Error handled in hook
    } finally {
      setEnrollingId(null);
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
            <h1 className="text-3xl font-bold">Members</h1>
          </div>
          {isAdmin && (
            <Link to="/members/add">
              <Button>
                <UserPlus className="mr-2 h-4 w-4" />
                Add Member
              </Button>
            </Link>
          )}
        </div>

        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle>Organization Members</CardTitle>
          </CardHeader>
          <CardContent>
            {members.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p>No members found. Add your first member to get started.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Employee ID</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Biometric</TableHead>
                      <TableHead>Status</TableHead>
                      {isAdmin && <TableHead>Actions</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {members.map((member) => (
                      <TableRow key={member.id}>
                        <TableCell className="font-medium">{member.profile.full_name}</TableCell>
                        <TableCell>{member.profile.email}</TableCell>
                        <TableCell>{member.employee_id || '-'}</TableCell>
                        <TableCell>{member.department || '-'}</TableCell>
                        <TableCell>
                          {member.last_fingerprint_enrollment ? (
                            <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                              <Fingerprint className="mr-1 h-3 w-3" />
                              Enrolled
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-amber-600 border-amber-200 bg-amber-50">
                              Not Enrolled
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant={member.is_active ? 'default' : 'secondary'}>
                            {member.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        {isAdmin && (
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {!member.last_fingerprint_enrollment && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  title="Enroll Fingerprint"
                                  onClick={() => handleEnroll(member.user_id)}
                                  disabled={registering && enrollingId === member.user_id}
                                >
                                  {registering && enrollingId === member.user_id ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Fingerprint className="h-4 w-4 text-primary" />
                                  )}
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeleteId(member.id)}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Member</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this member? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Members;
