import { useState, useEffect } from 'react';
import { Login } from './components/Login';
import { FarmerDashboard } from './components/FarmerDashboard';
import { CustomerDashboard } from './components/CustomerDashboard';
import { WorkerDashboard } from './components/WorkerDashboard';
import { AdminDashboard } from './components/AdminDashboard';

export type UserRole = 'farmer' | 'customer' | 'worker' | 'admin' | null;

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  location?: string;
  kycVerified?: boolean;
  rating?: number;
}

export interface Crop {
  id: string;
  farmerId: string;
  farmerName: string;
  farmerLocation: string;
  farmerRating: number;
  cropType: string;
  category: 'vegetable' | 'fruit' | 'grain' | 'other';
  quantity: number;
  unit: string;
  qualityGrade: 'A' | 'B' | 'C';
  pricePerUnit: number;
  marketPriceMin: number;
  marketPriceMax: number;
  suggestedPrice: number;
  images: string[];
  description: string;
  dateAdded: string;
  status: 'available' | 'pending' | 'sold';
}

export interface Order {
  id: string;
  cropId: string;
  customerId: string;
  customerName: string;
  farmerId: string;
  farmerName: string;
  workerId?: string;
  workerName?: string;
  cropName: string;
  quantity: number;
  pricePerUnit: number;
  totalAmount: number;
  status: 'pending' | 'accepted' | 'rejected' | 'in-transit' | 'delivered' | 'cancelled';
  orderDate: string;
  deliveryAddress: string;
  paymentMethod: string;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  customerRating?: number;
  farmerRating?: number;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    // Check for existing session
    const savedUser = localStorage.getItem('farmlink_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('farmlink_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('farmlink_user');
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {currentUser.role === 'farmer' && (
        <FarmerDashboard user={currentUser} onLogout={handleLogout} />
      )}
      {currentUser.role === 'customer' && (
        <CustomerDashboard user={currentUser} onLogout={handleLogout} />
      )}
      {currentUser.role === 'worker' && (
        <WorkerDashboard user={currentUser} onLogout={handleLogout} />
      )}
      {currentUser.role === 'admin' && (
        <AdminDashboard user={currentUser} onLogout={handleLogout} />
      )}
    </div>
  );
}
