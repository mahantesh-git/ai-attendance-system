import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { ArrowLeft, CheckCircle2, Fingerprint } from 'lucide-react';
import { z } from 'zod';
import { useWebAuthn } from '@/hooks/useWebAuthn';

const memberSchema = z.object({
  email: z.string().trim().email({ message: 'Invalid email address' }),
  fullName: z.string().trim().nonempty({ message: 'Full name is required' }).max(100),
  password: z.string().trim().min(8, { message: 'Password must be at least 8 characters' }),
  employeeId: z.string().trim().max(50),
  department: z.string().trim().max(100),
});

const AddMember = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { register, loading: registering } = useWebAuthn();

  const [step, setStep] = useState<'details' | 'enrollment'>('details');
  const [createdUserId, setCreatedUserId] = useState<string | null>(null);
  const [createdUserName, setCreatedUserName] = useState<string>('');

  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [department, setDepartment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) return;

    try {
      const validated = memberSchema.parse({ email, fullName, password, employeeId, department });
      setLoading(true);

      // Get organization and verify admin
      const { data: roleData } = await supabase
        .from('user_roles')
        .select('organization_id, role')
        .eq('user_id', user.id)
        .single();

      if (!roleData || roleData.role !== 'admin') {
        toast.error('Only admins can add members');
        return;
      }

      // Create user account
      const redirectUrl = `${window.location.origin}/dashboard`;
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: validated.email,
        password: validated.password,
        options: {
          data: {
            full_name: validated.fullName,
          },
          emailRedirectTo: redirectUrl,
        },
      });

      if (authError) {
        if (authError.message.includes('already registered')) {
          toast.error('This email is already registered');
        } else {
          toast.error(authError.message);
        }
        return;
      }

      if (!authData.user) {
        toast.error('Failed to create user account');
        return;
      }

      // Add user to organization using RPC function (bypasses RLS)
      // @ts-ignore - Custom RPC function not in generated types
      const { error: addError } = await supabase.rpc('add_user_to_organization', {
        _admin_user_id: user.id,
        _new_user_id: authData.user.id,
        _employee_id: validated.employeeId || null,
        _department: validated.department || null,
      });

      if (addError) {
        toast.error('Failed to add member to organization: ' + addError.message);
        return;
      }

      toast.success('Member account created successfully!');
      setCreatedUserId(authData.user.id);
      setCreatedUserName(validated.fullName);
      setStep('enrollment');
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else {
        console.error('Error adding member:', error);
        toast.error('Failed to add member');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEnrollFingerprint = async () => {
    if (!createdUserId) return;

    try {
      const result = await register(createdUserId);
      if (result && result.verified) {
        // Update last enrollment timestamp
        await supabase
          .from('organization_members')
          // @ts-ignore - Column added in recent migration
          .update({ last_fingerprint_enrollment: new Date().toISOString() })
          .eq('user_id', createdUserId);

        toast.success('Fingerprint enrolled successfully!');
        navigate('/members');
      }
    } catch (error) {
      // Error handled in hook
    }
  };

  if (step === 'enrollment') {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto p-4 sm:p-8">
          <div className="max-w-2xl mx-auto">
            <Card className="shadow-medium text-center">
              <CardHeader>
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                  <CheckCircle2 className="h-10 w-10 text-green-600" />
                </div>
                <CardTitle>Member Added Successfully</CardTitle>
                <CardDescription>
                  {createdUserName} has been added to the organization.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-muted/50 p-6 rounded-lg">
                  <h3 className="font-semibold mb-2">Enroll Fingerprint</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Click below to enroll a fingerprint for {createdUserName}.
                  </p>

                  <Button
                    onClick={handleEnrollFingerprint}
                    disabled={registering}
                    className="w-full sm:w-auto gap-2"
                  >
                    <Fingerprint className="h-4 w-4" />
                    {registering ? 'Enrolling...' : 'Enroll Fingerprint'}
                  </Button>
                </div>

                <div className="flex justify-center gap-4">
                  <Button variant="outline" onClick={() => navigate('/members')}>
                    Skip for Now
                  </Button>
                  <Button variant="ghost" onClick={() => {
                    setStep('details');
                    setCreatedUserId(null);
                    setEmail('');
                    setFullName('');
                    setPassword('');
                    setEmployeeId('');
                    setDepartment('');
                  }}>
                    Add Another Member
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-4 sm:p-8">
        <div className="mb-6 flex items-center gap-4">
          <Link to="/members">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">Add New Member</h1>
        </div>

        <Card className="max-w-2xl shadow-medium">
          <CardHeader>
            <CardTitle>Member Information</CardTitle>
            <CardDescription>Add a new member to your organization</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password *</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                />
                <p className="text-xs text-muted-foreground">
                  At least 8 characters
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="employeeId">Employee ID</Label>
                <Input
                  id="employeeId"
                  placeholder="EMP001"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Input
                  id="department"
                  placeholder="Engineering"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  disabled={loading}
                />
              </div>
              <div className="flex gap-4">
                <Button type="submit" disabled={loading}>
                  {loading ? 'Adding Member...' : 'Add Member'}
                </Button>
                <Link to="/members">
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AddMember;
