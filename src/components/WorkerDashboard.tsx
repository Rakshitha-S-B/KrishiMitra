import { useState, useEffect } from 'react';
import { User, Order } from '../App';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import {
  Truck,
  Package,
  CheckCircle,
  Clock,
  MapPin,
  Phone,
  Navigation,
  LogOut,
} from 'lucide-react';
import { mockOrders } from '../lib/mockData';

interface WorkerDashboardProps {
  user: User;
  onLogout: () => void;
}

export function WorkerDashboard({ user, onLogout }: WorkerDashboardProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [availableOrders, setAvailableOrders] = useState<Order[]>([]);
  const [myOrders, setMyOrders] = useState<Order[]>([]);

  useEffect(() => {
    const savedOrders = localStorage.getItem('farmlink_orders');
    const allOrders = savedOrders ? JSON.parse(savedOrders) : mockOrders;

    // Available orders for pickup (accepted but no worker assigned)
    const available = allOrders.filter(
      (o: Order) => o.status === 'accepted' && !o.workerId
    );
    setAvailableOrders(available);

    // Orders assigned to this worker
    const assigned = allOrders.filter((o: Order) => o.workerId === user.id);
    setMyOrders(assigned);

    setOrders(allOrders);
  }, [user.id]);

  const handleAcceptOrder = (orderId: string) => {
    const savedOrders = localStorage.getItem('farmlink_orders');
    const allOrders = savedOrders ? JSON.parse(savedOrders) : mockOrders;
    const updatedOrders = allOrders.map((o: Order) =>
      o.id === orderId
        ? {
            ...o,
            workerId: user.id,
            workerName: user.name,
            status: 'in-transit',
          }
        : o
    );
    localStorage.setItem('farmlink_orders', JSON.stringify(updatedOrders));

    // Update state
    setAvailableOrders(updatedOrders.filter((o: Order) => o.status === 'accepted' && !o.workerId));
    setMyOrders(updatedOrders.filter((o: Order) => o.workerId === user.id));
  };

  const handleUpdateStatus = (orderId: string, newStatus: Order['status']) => {
    const savedOrders = localStorage.getItem('farmlink_orders');
    const allOrders = savedOrders ? JSON.parse(savedOrders) : mockOrders;
    const updatedOrders = allOrders.map((o: Order) =>
      o.id === orderId ? { ...o, status: newStatus } : o
    );
    localStorage.setItem('farmlink_orders', JSON.stringify(updatedOrders));
    setMyOrders(updatedOrders.filter((o: Order) => o.workerId === user.id));
  };

  const stats = {
    totalDeliveries: myOrders.filter((o) => o.status === 'delivered').length,
    activeDeliveries: myOrders.filter((o) => o.status === 'in-transit').length,
    earnings: myOrders.filter((o) => o.status === 'delivered').length * 100, // ₹100 per delivery
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-orange-100 p-2 rounded-lg">
                <Truck className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h1 className="text-orange-600">FarmLink Delivery</h1>
                <p className="text-sm text-gray-600">{user.name}</p>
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
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Completed Deliveries</CardDescription>
              <CardTitle>{stats.totalDeliveries}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Active Deliveries</CardDescription>
              <CardTitle className="text-orange-600">{stats.activeDeliveries}</CardTitle>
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
        <Tabs defaultValue="available" className="space-y-4">
          <TabsList>
            <TabsTrigger value="available">
              Available Orders ({availableOrders.length})
            </TabsTrigger>
            <TabsTrigger value="active">
              My Deliveries ({myOrders.filter((o) => o.status !== 'delivered').length})
            </TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>

          <TabsContent value="available" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Available for Pickup</CardTitle>
                <CardDescription>Accept orders to start delivery</CardDescription>
              </CardHeader>
            </Card>

            {availableOrders.length > 0 ? (
              <div className="space-y-4">
                {availableOrders.map((order) => (
                  <Card key={order.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-base">
                            Order #{order.id.slice(-6).toUpperCase()}
                          </CardTitle>
                          <CardDescription>
                            {order.cropName} - {order.quantity} kg
                          </CardDescription>
                        </div>
                        <Badge variant="secondary">Ready for Pickup</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-3">
                          <div>
                            <p className="text-sm text-gray-600 flex items-center gap-1">
                              <Package className="w-4 h-4" />
                              Pickup From
                            </p>
                            <p className="font-medium">{order.farmerName}</p>
                            <p className="text-sm text-gray-600">{order.farmerName} Farm</p>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <p className="text-sm text-gray-600 flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              Deliver To
                            </p>
                            <p className="font-medium">{order.customerName}</p>
                            <p className="text-sm text-gray-600">{order.deliveryAddress}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <div>
                          <p className="text-sm text-green-700">Delivery Fee</p>
                          <p className="font-medium text-green-900">₹100</p>
                        </div>
                        <div>
                          <p className="text-sm text-green-700">Est. Distance</p>
                          <p className="font-medium text-green-900">~15 km</p>
                        </div>
                      </div>

                      <Button
                        className="w-full"
                        onClick={() => handleAcceptOrder(order.id)}
                      >
                        Accept & Start Delivery
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Clock className="w-12 h-12 text-gray-400 mb-4" />
                  <p className="text-gray-600">No available orders right now</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Check back soon for new delivery opportunities
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="active" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Active Deliveries</CardTitle>
                <CardDescription>Update delivery status</CardDescription>
              </CardHeader>
            </Card>

            {myOrders.filter((o) => o.status !== 'delivered').length > 0 ? (
              <div className="space-y-4">
                {myOrders
                  .filter((o) => o.status !== 'delivered')
                  .map((order) => (
                    <Card key={order.id} className="border-l-4 border-l-orange-500">
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-base">
                              Order #{order.id.slice(-6).toUpperCase()}
                            </CardTitle>
                            <CardDescription>
                              {order.cropName} - {order.quantity} kg
                            </CardDescription>
                          </div>
                          <Badge
                            variant={
                              order.status === 'in-transit' ? 'default' : 'secondary'
                            }
                          >
                            {order.status}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {/* Route Info */}
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <p className="text-sm text-gray-600 flex items-center gap-1">
                              <Package className="w-4 h-4" />
                              From
                            </p>
                            <p className="font-medium">{order.farmerName}</p>
                            <Button variant="outline" size="sm" className="w-full mt-2">
                              <Phone className="w-4 h-4 mr-2" />
                              Call Farmer
                            </Button>
                          </div>
                          <div className="space-y-2">
                            <p className="text-sm text-gray-600 flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              To
                            </p>
                            <p className="font-medium">{order.customerName}</p>
                            <Button variant="outline" size="sm" className="w-full mt-2">
                              <Phone className="w-4 h-4 mr-2" />
                              Call Customer
                            </Button>
                          </div>
                        </div>

                        {/* Navigation */}
                        <Button variant="outline" className="w-full">
                          <Navigation className="w-4 h-4 mr-2" />
                          Open in Maps
                        </Button>

                        {/* Status Update */}
                        <div className="space-y-2">
                          <p className="text-sm font-medium">Update Status:</p>
                          <div className="flex gap-2">
                            {order.status === 'in-transit' && (
                              <Button
                                size="sm"
                                className="flex-1"
                                onClick={() => handleUpdateStatus(order.id, 'delivered')}
                              >
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Mark as Delivered
                              </Button>
                            )}
                          </div>
                        </div>

                        <div className="p-3 bg-blue-50 rounded-lg">
                          <p className="text-sm text-blue-900">
                            💰 Delivery Fee: <strong>₹100</strong> (Paid after completion)
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Truck className="w-12 h-12 text-gray-400 mb-4" />
                  <p className="text-gray-600">No active deliveries</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Accept available orders to start delivering
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="completed" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Delivery History</CardTitle>
                <CardDescription>Your completed deliveries</CardDescription>
              </CardHeader>
            </Card>

            {myOrders.filter((o) => o.status === 'delivered').length > 0 ? (
              <div className="space-y-4">
                {myOrders
                  .filter((o) => o.status === 'delivered')
                  .map((order) => (
                    <Card key={order.id}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-base">
                              Order #{order.id.slice(-6).toUpperCase()}
                            </CardTitle>
                            <CardDescription>
                              {order.cropName} - {order.quantity} kg
                            </CardDescription>
                          </div>
                          <Badge variant="default">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Delivered
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <p className="text-sm text-gray-600">From</p>
                            <p className="font-medium">{order.farmerName}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">To</p>
                            <p className="font-medium">{order.customerName}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Earned</p>
                            <p className="font-medium text-green-600">₹100</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Package className="w-12 h-12 text-gray-400 mb-4" />
                  <p className="text-gray-600">No completed deliveries yet</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
