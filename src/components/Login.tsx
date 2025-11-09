import { useState } from 'react';
import { User, UserRole } from '../App';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Sprout, ShoppingBag, Truck, Shield } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

export function Login({ onLogin }: LoginProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>('farmer');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    password: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simulate authentication
    const user: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: formData.name || 'Demo User',
      email: formData.email || `${selectedRole}@farmlink.com`,
      phone: formData.phone || '+91 98765 43210',
      role: selectedRole,
      location: formData.location || 'Maharashtra, India',
      kycVerified: true,
      rating: 4.5,
    };

    onLogin(user);
  };

  const quickLogin = (role: UserRole) => {
    const demoUsers = {
      farmer: {
        id: 'farmer-1',
        name: 'Ramesh Kumar',
        email: 'ramesh@farmlink.com',
        phone: '+91 98765 43210',
        role: 'farmer' as UserRole,
        location: 'Nashik, Maharashtra',
        kycVerified: true,
        rating: 4.8,
      },
      customer: {
        id: 'customer-1',
        name: 'Priya Sharma',
        email: 'priya@farmlink.com',
        phone: '+91 98765 43211',
        role: 'customer' as UserRole,
        location: 'Mumbai, Maharashtra',
        kycVerified: true,
        rating: 4.5,
      },
      worker: {
        id: 'worker-1',
        name: 'Suresh Patil',
        email: 'suresh@farmlink.com',
        phone: '+91 98765 43212',
        role: 'worker' as UserRole,
        location: 'Nashik, Maharashtra',
        kycVerified: true,
        rating: 4.7,
      },
      admin: {
        id: 'admin-1',
        name: 'Admin User',
        email: 'admin@farmlink.com',
        phone: '+91 98765 43213',
        role: 'admin' as UserRole,
        location: 'Mumbai, Maharashtra',
        kycVerified: true,
        rating: 5.0,
      },
    };

    if (role) {
      onLogin(demoUsers[role]);
    }
  };

  const roles = [
    {
      id: 'farmer',
      title: 'Farmer',
      description: 'List your crops and get fair prices',
      icon: Sprout,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      id: 'customer',
      title: 'Customer',
      description: 'Buy fresh produce directly from farmers',
      icon: ShoppingBag,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      id: 'worker',
      title: 'Delivery Worker',
      description: 'Help deliver crops and assist farmers',
      icon: Truck,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      id: 'admin',
      title: 'Admin',
      description: 'Manage platform and monitor operations',
      icon: Shield,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-yellow-50 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sprout className="w-10 h-10 text-green-600" />
            <h1 className="text-green-600">FarmLink</h1>
          </div>
          <p className="text-gray-600">Connecting Farmers Directly with Customers</p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Quick Demo Access</CardTitle>
            <CardDescription>Click any role to explore the platform</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {roles.map((role) => (
                <button
                  key={role.id}
                  onClick={() => quickLogin(role.id as UserRole)}
                  className={`${role.bgColor} p-6 rounded-lg border-2 border-transparent hover:border-gray-300 transition-all text-left group`}
                >
                  <role.icon className={`w-8 h-8 ${role.color} mb-3`} />
                  <h3 className={role.color}>{role.title}</h3>
                  <p className="text-gray-600 text-sm mt-1">{role.description}</p>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{isRegistering ? 'Create Account' : 'Sign In'}</CardTitle>
            <CardDescription>
              {isRegistering ? 'Register your account' : 'Sign in to your account'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Select Role</Label>
                <Tabs value={selectedRole || 'farmer'} onValueChange={(v) => setSelectedRole(v as UserRole)}>
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="farmer">Farmer</TabsTrigger>
                    <TabsTrigger value="customer">Customer</TabsTrigger>
                    <TabsTrigger value="worker">Worker</TabsTrigger>
                    <TabsTrigger value="admin">Admin</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              {isRegistering && (
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email or Phone</Label>
                <Input
                  id="email"
                  type="text"
                  placeholder="email@example.com or +91 XXXXX XXXXX"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              {isRegistering && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      placeholder="+91 XXXXX XXXXX"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      placeholder="Village, Taluk, District"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    />
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>

              <Button type="submit" className="w-full">
                {isRegistering ? 'Register' : 'Sign In'}
              </Button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setIsRegistering(!isRegistering)}
                  className="text-green-600 hover:underline"
                >
                  {isRegistering
                    ? 'Already have an account? Sign in'
                    : "Don't have an account? Register"}
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
