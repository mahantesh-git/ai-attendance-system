import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { ArrowLeft, Loader2, Calendar } from 'lucide-react';

const CreateSession = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        session_date: new Date().toISOString().split('T')[0],
        start_time: '09:00',
        end_time: '17:00',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { error } = await supabase.rpc('create_org_session', {
                _name: formData.name,
                _session_date: formData.session_date,
                _start_time: formData.start_time,
                _end_time: formData.end_time,
            });

            if (error) throw error;

            toast.success('Session created successfully');
            navigate('/sessions');
        } catch (error: any) {
            console.error('Error creating session:', error);
            toast.error(error.message || 'Failed to create session');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <div className="container mx-auto p-4 sm:p-8">
                <div className="mb-6 flex items-center gap-4">
                    <Link to="/sessions">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <h1 className="text-3xl font-bold">Create New Session</h1>
                </div>

                <Card className="max-w-2xl shadow-medium">
                    <CardHeader>
                        <CardTitle>Session Details</CardTitle>
                        <CardDescription>Schedule a new attendance session</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Session Name *</Label>
                                <Input
                                    id="name"
                                    placeholder="e.g., Daily Standup, Town Hall"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="session_date">Date *</Label>
                                <Input
                                    id="session_date"
                                    type="date"
                                    value={formData.session_date}
                                    onChange={(e) => setFormData({ ...formData, session_date: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="start_time">Start Time *</Label>
                                    <Input
                                        id="start_time"
                                        type="time"
                                        value={formData.start_time}
                                        onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="end_time">End Time *</Label>
                                    <Input
                                        id="end_time"
                                        type="time"
                                        value={formData.end_time}
                                        onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="pt-4 flex justify-end gap-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => navigate('/sessions')}
                                    disabled={loading}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={loading} className="gap-2">
                                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                                    Create Session
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default CreateSession;
