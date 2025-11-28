import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Fingerprint, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useWebAuthn } from '@/hooks/useWebAuthn';
import { useAttendance } from '@/hooks/useAttendance';
import { useAuth } from '@/lib/auth';

const Attendance = () => {
  const { user } = useAuth();
  const { authenticate, loading: authLoading } = useWebAuthn();
  const { activeSessions, loadingSessions, markAttendance, isMarking } = useAttendance();
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');

  const handleFingerprintScan = async () => {
    if (!selectedSessionId) {
      toast.error('Please select a session first');
      return;
    }

    if (!user) return;

    try {
      // 1. Authenticate with fingerprint
      const verification = await authenticate();

      // 2. Mark attendance
      if (verification && verification.verified) {
        await markAttendance({
          sessionId: selectedSessionId,
          userId: user.id,
          verificationData: verification
        });
      }
    } catch (error) {
      // Error is handled in the hooks
      console.error(error);
    }
  };

  const isLoading = authLoading || isMarking;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-4 sm:p-8">
        <div className="mb-6 flex items-center gap-4">
          <Link to="/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">Mark Attendance</h1>
        </div>

        <div className="max-w-2xl mx-auto">
          <Card className="shadow-large">
            <CardHeader className="text-center">
              <CardTitle>Fingerprint Authentication</CardTitle>
              <CardDescription>Select a session and verify your identity</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center space-y-8 py-8">

              {/* Session Selection */}
              <div className="w-full max-w-xs space-y-2">
                <label className="text-sm font-medium">Select Session</label>
                {loadingSessions ? (
                  <div className="h-10 w-full animate-pulse rounded-md bg-muted" />
                ) : (
                  <Select value={selectedSessionId} onValueChange={setSelectedSessionId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a session..." />
                    </SelectTrigger>
                    <SelectContent>
                      {activeSessions?.length === 0 ? (
                        <SelectItem value="none" disabled>No active sessions</SelectItem>
                      ) : (
                        activeSessions?.map((session: any) => (
                          <SelectItem key={session.id} value={session.id}>
                            {session.name} ({session.start_time.slice(0, 5)} - {session.end_time.slice(0, 5)})
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                )}
              </div>

              {/* Fingerprint Scanner UI */}
              <div
                className={`relative flex h-48 w-48 items-center justify-center rounded-full border-4 ${isLoading ? 'border-primary animate-pulse' : 'border-muted'
                  } bg-muted/30 transition-all`}
              >
                <Fingerprint className={`h-24 w-24 ${isLoading ? 'text-primary' : 'text-muted-foreground'} transition-colors`} />
                {isLoading && (
                  <div className="absolute inset-0 rounded-full border-4 border-primary animate-ping" />
                )}
              </div>

              <div className="text-center space-y-4">
                {isLoading ? (
                  <div className="space-y-2">
                    <p className="text-lg font-medium">Verifying identity...</p>
                    <p className="text-sm text-muted-foreground">Please follow browser prompts</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-lg font-medium">Ready to scan</p>
                    <p className="text-sm text-muted-foreground">Select session and click button below</p>
                  </div>
                )}
              </div>

              <Button
                size="lg"
                onClick={handleFingerprintScan}
                disabled={isLoading || !selectedSessionId || loadingSessions}
                className="min-w-[200px]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  'Scan Fingerprint'
                )}
              </Button>

              <div className="text-center text-sm text-muted-foreground">
                <p>Requires a device with biometric sensor (TouchID, Windows Hello, etc.)</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Attendance;
