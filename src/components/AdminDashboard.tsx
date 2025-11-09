import { useState, useEffect } from 'react';
import { User, Crop, Order } from '../App';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Input } from './ui/input';
import {
  Shield,
  Users,
  TrendingUp,
  Package,
  DollarSign,
  Search,
  CheckCircle,
  XCircle,
  LogOut,
  BarChart3,
  Calendar,
} from 'lucide-react';
import { mockCrops, mockOrders, marketPriceData } from '../lib/mockData';

interface AdminDashboardProps {
  user: User;
  onLogout: () => void;
}

export function AdminDashboard({ user, onLogout }: AdminDashboardProps) {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const savedCrops = localStorage.getItem('farmlink_crops');
    const allCrops = savedCrops ? JSON.parse(savedCrops) : mockCrops;
    setCrops(allCrops);

    const savedOrders = localStorage.getItem('farmlink_orders');
    const allOrders = savedOrders ? JSON.parse(savedOrders) : mockOrders;
    setOrders(allOrders);
  }, []);

  // Calculate statistics
  const stats = {
    totalUsers: 150, // Mock data
    totalFarmers: 45,
    totalCustomers: 95,
    totalWorkers: 10,
    totalCrops: crops.length,
    activeCrops: crops.filter((c) => c.status === 'available').length,
    totalOrders: orders.length,
    completedOrders: orders.filter((o) => o.status === 'delivered').length,
    totalRevenue: orders
      .filter((o) => o.paymentStatus === 'paid')
      .reduce((sum, o) => sum + o.totalAmount, 0),
    platformFee: orders
      .filter((o) => o.paymentStatus === 'paid')
      .reduce((sum, o) => sum + o.totalAmount * 0.05, 0), // 5% platform fee
  };

  // Top performing farmers
  const farmerStats = crops.reduce((acc, crop) => {
    if (!acc[crop.farmerId]) {
      acc[crop.farmerId] = {
        name: crop.farmerName,
        location: crop.farmerLocation,
        totalListings: 0,
        rating: crop.farmerRating,
      };
    }
    acc[crop.farmerId].totalListings += 1;
    return acc;
  }, {} as Record<string, { name: string; location: string; totalListings: number; rating: number }>);

  const topFarmers = Object.values(farmerStats)
    .sort((a, b) => b.totalListings - a.totalListings)
    .slice(0, 5);

  // Popular crops
  const cropStats = crops.reduce((acc, crop) => {
    if (!acc[crop.cropType]) {
      acc[crop.cropType] = { count: 0, totalQuantity: 0 };
    }
    acc[crop.cropType].count += 1;
    acc[crop.cropType].totalQuantity += crop.quantity;
    return acc;
  }, {} as Record<string, { count: number; totalQuantity: number }>);

  const popularCrops = Object.entries(cropStats)
    .sort(([, a], [, b]) => b.count - a.count)
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-purple-100 p-2 rounded-lg">
                <Shield className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h1 className="text-purple-600">FarmLink Admin</h1>
                <p className="text-sm text-gray-600">Admin Dashboard</p>
              </div>
            </div>
            <Button variant="outline" onClick={onLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardDescription>Total Users</CardDescription>
                <Users className="w-4 h-4 text-gray-500" />
              </div>
              <CardTitle>{stats.totalUsers}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-gray-500">
                {stats.totalFarmers} farmers • {stats.totalCustomers} customers
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardDescription>Total Listings</CardDescription>
                <Package className="w-4 h-4 text-gray-500" />
              </div>
              <CardTitle>{stats.totalCrops}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-green-600">{stats.activeCrops} active</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardDescription>Total Orders</CardDescription>
                <TrendingUp className="w-4 h-4 text-gray-500" />
              </div>
              <CardTitle>{stats.totalOrders}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-green-600">
                {stats.completedOrders} completed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardDescription>Platform Revenue</CardDescription>
                <DollarSign className="w-4 h-4 text-gray-500" />
              </div>
              <CardTitle className="text-green-600">
                ₹{stats.platformFee.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-gray-500">
                From ₹{stats.totalRevenue.toLocaleString()} GMV
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="crops">Crop Listings</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="prices">Market Prices</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Top Farmers */}
              <Card>
                <CardHeader>
                  <CardTitle>Top Performing Farmers</CardTitle>
                  <CardDescription>Based on total listings</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {topFarmers.map((farmer, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center">
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-medium">{farmer.name}</p>
                            <p className="text-sm text-gray-600">{farmer.location}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{farmer.totalListings} listings</p>
                          <p className="text-sm text-yellow-600">★ {farmer.rating}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Popular Crops */}
              <Card>
                <CardHeader>
                  <CardTitle>Popular Crops</CardTitle>
                  <CardDescription>Most listed crop types</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {popularCrops.map(([cropType, data], index) => (
                      <div
                        key={cropType}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center">
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-medium">{cropType}</p>
                            <p className="text-sm text-gray-600">
                              {data.totalQuantity.toLocaleString()} kg total
                            </p>
                          </div>
                        </div>
                        <p className="font-medium">{data.count} listings</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Platform Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {orders.slice(0, 5).map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <Package className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="font-medium">
                            Order #{order.id.slice(-6).toUpperCase()}
                          </p>
                          <p className="text-sm text-gray-600">
                            {order.customerName} ordered {order.quantity} kg {order.cropName}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={order.status === 'delivered' ? 'default' : 'secondary'}
                      >
                        {order.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="crops" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>All Crop Listings</CardTitle>
                    <CardDescription>Monitor and verify listings</CardDescription>
                  </div>
                  <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      placeholder="Search crops..."
                      className="pl-10"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {crops
                    .filter(
                      (crop) =>
                        crop.cropType.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        crop.farmerName.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                    .slice(0, 10)
                    .map((crop) => (
                      <div
                        key={crop.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <img
                            src={crop.images[0]}
                            alt={crop.cropType}
                            className="w-16 h-16 object-cover rounded"
                          />
                          <div>
                            <p className="font-medium">{crop.cropType}</p>
                            <p className="text-sm text-gray-600">
                              {crop.farmerName} • {crop.farmerLocation}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="secondary">Grade {crop.qualityGrade}</Badge>
                              <span className="text-sm text-gray-600">
                                {crop.quantity} {crop.unit}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-green-600">
                            ₹{crop.pricePerUnit}/{crop.unit}
                          </p>
                          <Badge
                            variant={crop.status === 'available' ? 'default' : 'secondary'}
                            className="mt-2"
                          >
                            {crop.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Order Management</CardTitle>
                <CardDescription>Monitor all platform orders</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div>
                        <p className="font-medium">Order #{order.id.slice(-6).toUpperCase()}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          {order.cropName} • {order.quantity} kg • ₹
                          {order.totalAmount.toLocaleString()}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm">
                          <span className="text-gray-600">
                            Farmer: <strong>{order.farmerName}</strong>
                          </span>
                          <span className="text-gray-600">
                            Customer: <strong>{order.customerName}</strong>
                          </span>
                          {order.workerName && (
                            <span className="text-gray-600">
                              Worker: <strong>{order.workerName}</strong>
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right space-y-2">
                        <Badge
                          variant={
                            order.status === 'delivered'
                              ? 'default'
                              : order.status === 'rejected'
                              ? 'destructive'
                              : 'secondary'
                          }
                        >
                          {order.status}
                        </Badge>
                        <p className="text-xs text-gray-500">{order.orderDate}</p>
                        <Badge variant="outline">{order.paymentStatus}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="prices" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Market Price Management</CardTitle>
                <CardDescription>
                  Update daily mandi/market prices for accurate suggestions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(marketPriceData).map(([crop, data]) => (
                    <Card key={crop}>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base capitalize">{crop}</CardTitle>
                          <Badge variant="secondary">{data.trend}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Min Price:</span>
                            <span className="font-medium">₹{data.min}/kg</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Max Price:</span>
                            <span className="font-medium">₹{data.max}/kg</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Suggested:</span>
                            <span className="font-medium text-green-600">
                              ₹{data.suggested}/kg
                            </span>
                          </div>
                          <Button variant="outline" size="sm" className="w-full mt-2">
                            Update Prices
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
