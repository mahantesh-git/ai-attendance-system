import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Fingerprint, Shield, Users, BarChart3, Clock, CheckCircle2 } from 'lucide-react';
import heroImage from '@/assets/hero-image.jpg';

const Landing = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Fingerprint className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">AttendPro</span>
          </div>
          <nav className="flex items-center gap-4">
            <Link to="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link to="/register-org">
              <Button>Start Free Trial</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="container mx-auto px-4 py-20 sm:py-32">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="flex flex-col justify-center space-y-8 animate-fade-in">
              <div className="space-y-4">
                <h1 className="text-4xl font-bold tracking-tight sm:text-5xl xl:text-6xl">
                  Secure Attendance Management with{' '}
                  <span className="bg-gradient-primary bg-clip-text text-transparent">
                    Fingerprint Authentication
                  </span>
                </h1>
                <p className="text-lg text-muted-foreground sm:text-xl">
                  Modern, multi-tenant attendance system for schools, colleges, and organizations. 
                  Manage your team's attendance with enterprise-grade security.
                </p>
              </div>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Link to="/register-org">
                  <Button size="lg" className="w-full sm:w-auto shadow-medium">
                    Create Your Organization
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto">
                    Sign In
                  </Button>
                </Link>
              </div>
              <div className="flex items-center gap-8 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <span>14-day free trial</span>
                </div>
              </div>
            </div>
            <div className="relative lg:block">
              <img
                src={heroImage}
                alt="Attendance Management System"
                className="rounded-2xl shadow-large object-cover w-full h-[400px] lg:h-[600px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl font-bold sm:text-4xl">Everything You Need</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Powerful features designed for modern organizations
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              icon={<Fingerprint className="h-10 w-10 text-primary" />}
              title="Fingerprint Authentication"
              description="Secure, contactless attendance marking using advanced fingerprint recognition technology."
            />
            <FeatureCard
              icon={<Shield className="h-10 w-10 text-primary" />}
              title="Enterprise Security"
              description="Bank-level security with role-based access control and complete data isolation."
            />
            <FeatureCard
              icon={<Users className="h-10 w-10 text-primary" />}
              title="Multi-Tenant Architecture"
              description="Each organization gets its own isolated workspace with custom branding."
            />
            <FeatureCard
              icon={<BarChart3 className="h-10 w-10 text-primary" />}
              title="Real-Time Analytics"
              description="Comprehensive attendance reports and insights at your fingertips."
            />
            <FeatureCard
              icon={<Clock className="h-10 w-10 text-primary" />}
              title="Session Management"
              description="Organize attendance by classes, shifts, or custom time slots."
            />
            <FeatureCard
              icon={<CheckCircle2 className="h-10 w-10 text-primary" />}
              title="Easy Setup"
              description="Get started in minutes. No technical expertise required."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-hero rounded-2xl p-12 text-center text-white shadow-large">
            <h2 className="text-3xl font-bold mb-4 sm:text-4xl">
              Ready to Transform Your Attendance Management?
            </h2>
            <p className="text-lg mb-8 opacity-90 max-w-2xl mx-auto">
              Join hundreds of organizations using AttendPro for secure, efficient attendance tracking.
            </p>
            <Link to="/register-org">
              <Button size="lg" variant="secondary" className="shadow-medium">
                Start Your Free Trial
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>&copy; 2025 AttendPro. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) => (
  <div className="rounded-xl border bg-card p-6 shadow-soft hover:shadow-medium transition-shadow">
    <div className="mb-4">{icon}</div>
    <h3 className="text-xl font-semibold mb-2">{title}</h3>
    <p className="text-muted-foreground">{description}</p>
  </div>
);

export default Landing;
