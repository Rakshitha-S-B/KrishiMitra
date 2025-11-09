import { useState, useEffect } from 'react';
import { User, Crop, Order } from '../App';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import {
  LogOut,
  Plus,
  Package,
  MessageSquare,
  TrendingUp,
  Bell,
  Settings,
  Star,
} from 'lucide-react';
import { AddCropDialog } from './AddCropDialog';
import { ChatbotWidget } from './ChatbotWidget';
import { mockCrops, mockOrders } from '../lib/mockData';

interface FarmerDashboardProps {
  user: User;
  onLogout: () => void;
}

export function FarmerDashboard({ user, onLogout }: FarmerDashboardProps) {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [showAddCrop, setShowAddCrop] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);

  useEffect(() => {
    // Load farmer's crops
    const savedCrops = localStorage.getItem('farmlink_crops');
    if (savedCrops) {
      const allCrops = JSON.parse(savedCrops);
      setCrops(allCrops.filter((c: Crop) => c.farmerId === user.id));
    } else {
      const farmerCrops = mockCrops.filter((c) => c.farmerId === user.id);
      setCrops(farmerCrops);
      localStorage.setItem('farmlink_crops', JSON.stringify(mockCrops));
    }

    // Load farmer's orders
    const savedOrders = localStorage.getItem('farmlink_orders');
    if (savedOrders) {
      const allOrders = JSON.parse(savedOrders);
      setOrders(allOrders.filter((o: Order) => o.farmerId === user.id));
    } else {
      const farmerOrders = mockOrders.filter((o) => o.farmerId === user.id);
      setOrders(farmerOrders);
      localStorage.setItem('farmlink_orders', JSON.stringify(mockOrders));
    }
  }, [user.id]);

  const handleAddCrop = (crop: Crop) => {
    const savedCrops = localStorage.getItem('farmlink_crops');
    const allCrops = savedCrops ? JSON.parse(savedCrops) : mockCrops;
    const updatedCrops = [...allCrops, crop];
    localStorage.setItem('farmlink_crops', JSON.stringify(updatedCrops));
    setCrops(updatedCrops.filter((c: Crop) => c.farmerId === user.id));
  };

  const handleOrderAction = (orderId: string, action: 'accept' | 'reject') => {
    const savedOrders = localStorage.getItem('farmlink_orders');
    const allOrders = savedOrders ? JSON.parse(savedOrders) : mockOrders;
    const updatedOrders = allOrders.map((o: Order) =>
      o.id === orderId
        ? { ...o, status: action === 'accept' ? 'accepted' : 'rejected' }
        : o
    );
    localStorage.setItem('farmlink_orders', JSON.stringify(updatedOrders));
    setOrders(updatedOrders.filter((o: Order) => o.farmerId === user.id));
  };

  const stats = {
    totalCrops: crops.length,
    activeCrops: crops.filter((c) => c.status === 'available').length,
    totalOrders: orders.length,
    pendingOrders: orders.filter((o) => o.status === 'pending').length,
    earnings: orders
      .filter((o) => o.paymentStatus === 'paid')
      .reduce((sum, o) => sum + o.totalAmount, 0),
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-green-100 p-2 rounded-lg">
                <Package className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h1 className="text-green-600">FarmLink Farmer</h1>
                <p className="text-sm text-gray-600">{user.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon">
                <Bell className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon">
                <Settings className="w-5 h-5" />
              </Button>
              <Button variant="outline" onClick={onLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Listings</CardDescription>
              <CardTitle>{stats.totalCrops}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Active Crops</CardDescription>
              <CardTitle>{stats.activeCrops}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Orders</CardDescription>
              <CardTitle>{stats.totalOrders}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Pending Orders</CardDescription>
              <CardTitle className="text-orange-600">{stats.pendingOrders}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Earnings</CardDescription>
              <CardTitle className="text-green-600">₹{stats.earnings.toLocaleString()}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="crops" className="space-y-4">
          <TabsList>
            <TabsTrigger value="crops">My Crops</TabsTrigger>
            <TabsTrigger value="orders">Orders ({stats.pendingOrders})</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="crops" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2>My Crop Listings</h2>
              <Button onClick={() => setShowAddCrop(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add New Crop
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {crops.map((crop) => (
                <Card key={crop.id}>
                  <CardHeader className="pb-3">
                    <div className="aspect-video w-full bg-gray-100 rounded-lg overflow-hidden mb-3">
                      <img
                        src={crop.images[0]}
                        alt={crop.cropType}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{crop.cropType}</CardTitle>
                        <CardDescription>{crop.quantity} {crop.unit}</CardDescription>
                      </div>
                      <Badge variant={crop.status === 'available' ? 'default' : 'secondary'}>
                        {crop.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Quality Grade:</span>
                        <span className="font-medium">Grade {crop.qualityGrade}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Your Price:</span>
                        <span className="font-medium text-green-600">₹{crop.pricePerUnit}/{crop.unit}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Market Range:</span>
                        <span className="text-xs">₹{crop.marketPriceMin}-{crop.marketPriceMax}</span>
                      </div>
                      <div className="text-xs text-gray-500">
                        Listed on {new Date(crop.dateAdded).toLocaleDateString()}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {crops.length === 0 && (
                <Card className="col-span-full">
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <Package className="w-12 h-12 text-gray-400 mb-4" />
                    <p className="text-gray-600 mb-4">No crops listed yet</p>
                    <Button onClick={() => setShowAddCrop(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Your First Crop
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="orders" className="space-y-4">
            <h2>Order Management</h2>
            {orders.map((order) => (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>Order #{order.id.slice(-6).toUpperCase()}</CardTitle>
                      <CardDescription>{order.cropName} - {order.quantity} kg</CardDescription>
                    </div>
                    <Badge
                      variant={
                        order.status === 'pending'
                          ? 'default'
                          : order.status === 'delivered'
                          ? 'default'
                          : 'secondary'
                      }
                    >
                      {order.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Customer</p>
                      <p className="font-medium">{order.customerName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Delivery Address</p>
                      <p className="font-medium">{order.deliveryAddress}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Order Amount</p>
                      <p className="font-medium text-green-600">₹{order.totalAmount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Payment</p>
                      <p className="font-medium">{order.paymentMethod}</p>
                      <Badge variant="secondary" className="mt-1">
                        {order.paymentStatus}
                      </Badge>
                    </div>
                  </div>
                  {order.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleOrderAction(order.id, 'accept')}
                      >
                        Accept Order
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleOrderAction(order.id, 'reject')}
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                  {order.workerName && (
                    <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-900">
                        Assigned to delivery worker: <strong>{order.workerName}</strong>
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}

            {orders.length === 0 && (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <TrendingUp className="w-12 h-12 text-gray-400 mb-4" />
                  <p className="text-gray-600">No orders yet</p>
                  <p className="text-sm text-gray-500 mt-2">Orders will appear here when customers place them</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="analytics">
            <Card>
              <CardHeader>
                <CardTitle>Performance Analytics</CardTitle>
                <CardDescription>Your selling performance overview</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm text-gray-600">Average Rating</p>
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{user.rating} / 5.0</span>
                      </div>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-600" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-green-50 rounded-lg">
                      <p className="text-sm text-gray-600">Total Revenue</p>
                      <p className="font-medium text-green-600 mt-1">₹{stats.earnings.toLocaleString()}</p>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <p className="text-sm text-gray-600">Orders Completed</p>
                      <p className="font-medium text-blue-600 mt-1">
                        {orders.filter((o) => o.status === 'delivered').length}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-yellow-50 rounded-lg">
                    <p className="font-medium mb-2">💡 Pro Tip</p>
                    <p className="text-sm text-gray-700">
                      Upload clear photos and maintain Grade A quality to get better prices. Customers prefer verified sellers with high ratings!
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3">
        <Button
          size="lg"
          className="rounded-full shadow-lg"
          onClick={() => setShowChatbot(!showChatbot)}
        >
          <MessageSquare className="w-5 h-5 mr-2" />
          Ask AI Assistant
        </Button>
      </div>

      {/* Dialogs */}
      {showAddCrop && (
        <AddCropDialog
          user={user}
          onClose={() => setShowAddCrop(false)}
          onAdd={handleAddCrop}
        />
      )}

      {showChatbot && <ChatbotWidget onClose={() => setShowChatbot(false)} />}
    </div>
  );
}
