import { useState, useEffect } from 'react';
import { User, Crop, Order } from '../App';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import {
  ShoppingCart,
  Search,
  Filter,
  MapPin,
  Star,
  LogOut,
  Package,
  Phone,
  MessageCircle,
} from 'lucide-react';
import { mockCrops, mockOrders } from '../lib/mockData';

interface CustomerDashboardProps {
  user: User;
  onLogout: () => void;
}

interface CartItem extends Crop {
  cartQuantity: number;
}

export function CustomerDashboard({ user, onLogout }: CustomerDashboardProps) {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [filteredCrops, setFilteredCrops] = useState<Crop[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedCrop, setSelectedCrop] = useState<Crop | null>(null);

  useEffect(() => {
    // Load crops
    const savedCrops = localStorage.getItem('farmlink_crops');
    const allCrops = savedCrops ? JSON.parse(savedCrops) : mockCrops;
    const availableCrops = allCrops.filter((c: Crop) => c.status === 'available');
    setCrops(availableCrops);
    setFilteredCrops(availableCrops);

    // Load orders
    const savedOrders = localStorage.getItem('farmlink_orders');
    if (savedOrders) {
      const allOrders = JSON.parse(savedOrders);
      setOrders(allOrders.filter((o: Order) => o.customerId === user.id));
    }

    // Load cart
    const savedCart = localStorage.getItem(`farmlink_cart_${user.id}`);
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, [user.id]);

  useEffect(() => {
    // Filter crops
    let filtered = crops;

    if (searchQuery) {
      filtered = filtered.filter((crop) =>
        crop.cropType.toLowerCase().includes(searchQuery.toLowerCase()) ||
        crop.farmerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        crop.farmerLocation.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter((crop) => crop.category === categoryFilter);
    }

    setFilteredCrops(filtered);
  }, [searchQuery, categoryFilter, crops]);

  const addToCart = (crop: Crop, quantity: number) => {
    const existingItem = cart.find((item) => item.id === crop.id);
    let updatedCart;

    if (existingItem) {
      updatedCart = cart.map((item) =>
        item.id === crop.id
          ? { ...item, cartQuantity: item.cartQuantity + quantity }
          : item
      );
    } else {
      updatedCart = [...cart, { ...crop, cartQuantity: quantity }];
    }

    setCart(updatedCart);
    localStorage.setItem(`farmlink_cart_${user.id}`, JSON.stringify(updatedCart));
  };

  const removeFromCart = (cropId: string) => {
    const updatedCart = cart.filter((item) => item.id !== cropId);
    setCart(updatedCart);
    localStorage.setItem(`farmlink_cart_${user.id}`, JSON.stringify(updatedCart));
  };

  const updateCartQuantity = (cropId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cropId);
      return;
    }

    const updatedCart = cart.map((item) =>
      item.id === cropId ? { ...item, cartQuantity: quantity } : item
    );
    setCart(updatedCart);
    localStorage.setItem(`farmlink_cart_${user.id}`, JSON.stringify(updatedCart));
  };

  const handleCheckout = () => {
    const newOrders = cart.map((item) => {
      const order: Order = {
        id: `order-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        cropId: item.id,
        customerId: user.id,
        customerName: user.name,
        farmerId: item.farmerId,
        farmerName: item.farmerName,
        cropName: item.cropType,
        quantity: item.cartQuantity,
        pricePerUnit: item.pricePerUnit,
        totalAmount: item.cartQuantity * item.pricePerUnit,
        status: 'pending',
        orderDate: new Date().toISOString().split('T')[0],
        deliveryAddress: user.location || 'Mumbai, Maharashtra',
        paymentMethod: 'UPI',
        paymentStatus: 'paid',
      };
      return order;
    });

    // Save orders
    const savedOrders = localStorage.getItem('farmlink_orders');
    const allOrders = savedOrders ? JSON.parse(savedOrders) : mockOrders;
    const updatedOrders = [...allOrders, ...newOrders];
    localStorage.setItem('farmlink_orders', JSON.stringify(updatedOrders));

    // Clear cart
    setCart([]);
    localStorage.removeItem(`farmlink_cart_${user.id}`);

    // Update local orders
    setOrders([...orders, ...newOrders]);

    alert('Orders placed successfully! Farmers will be notified.');
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.pricePerUnit * item.cartQuantity, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <ShoppingCart className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-blue-600">FarmLink Market</h1>
                <p className="text-sm text-gray-600">{user.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => {}}
                className="relative"
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Cart
                {cart.length > 0 && (
                  <Badge className="ml-2 absolute -top-2 -right-2">{cart.length}</Badge>
                )}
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
        <Tabs defaultValue="browse" className="space-y-4">
          <TabsList>
            <TabsTrigger value="browse">Browse Crops</TabsTrigger>
            <TabsTrigger value="cart">
              Cart ({cart.length})
            </TabsTrigger>
            <TabsTrigger value="orders">My Orders</TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-4">
            {/* Search and Filters */}
            <Card>
              <CardHeader>
                <CardTitle>Find Fresh Produce</CardTitle>
                <CardDescription>Direct from local farmers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      placeholder="Search by crop, farmer, or location..."
                      className="pl-10"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-full md:w-[200px]">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      <SelectItem value="vegetable">Vegetables</SelectItem>
                      <SelectItem value="fruit">Fruits</SelectItem>
                      <SelectItem value="grain">Grains</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Crop Listings */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCrops.map((crop) => (
                <Card key={crop.id} className="overflow-hidden hover:shadow-lg transition">
                  <div className="aspect-video w-full bg-gray-100 overflow-hidden">
                    <img
                      src={crop.images[0]}
                      alt={crop.cropType}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{crop.cropType}</CardTitle>
                        <CardDescription className="flex items-center gap-1 mt-1">
                          <MapPin className="w-3 h-3" />
                          {crop.farmerLocation}
                        </CardDescription>
                      </div>
                      <Badge>Grade {crop.qualityGrade}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">Farmer</p>
                        <p className="font-medium">{crop.farmerName}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm">{crop.farmerRating}</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm text-gray-600">Available</p>
                        <p className="font-medium">{crop.quantity} {crop.unit}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Price</p>
                        <p className="font-medium text-green-600">₹{crop.pricePerUnit}/{crop.unit}</p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => setSelectedCrop(crop)}
                      >
                        <Phone className="w-4 h-4 mr-1" />
                        Contact
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          addToCart(crop, 10);
                          alert(`Added 10 ${crop.unit} to cart`);
                        }}
                      >
                        <ShoppingCart className="w-4 h-4 mr-1" />
                        Add to Cart
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {filteredCrops.length === 0 && (
                <Card className="col-span-full">
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <Search className="w-12 h-12 text-gray-400 mb-4" />
                    <p className="text-gray-600">No crops found matching your criteria</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="cart" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Shopping Cart</CardTitle>
                <CardDescription>{cart.length} items in your cart</CardDescription>
              </CardHeader>
              <CardContent>
                {cart.length > 0 ? (
                  <div className="space-y-4">
                    {cart.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-4 p-4 border rounded-lg"
                      >
                        <img
                          src={item.images[0]}
                          alt={item.cropType}
                          className="w-20 h-20 object-cover rounded"
                        />
                        <div className="flex-1">
                          <h3>{item.cropType}</h3>
                          <p className="text-sm text-gray-600">{item.farmerName}</p>
                          <p className="text-sm text-green-600">₹{item.pricePerUnit}/{item.unit}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateCartQuantity(item.id, item.cartQuantity - 10)}
                          >
                            -
                          </Button>
                          <span className="w-16 text-center">{item.cartQuantity} {item.unit}</span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateCartQuantity(item.id, item.cartQuantity + 10)}
                          >
                            +
                          </Button>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">₹{(item.pricePerUnit * item.cartQuantity).toLocaleString()}</p>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeFromCart(item.id)}
                            className="text-red-600"
                          >
                            Remove
                          </Button>
                        </div>
                      </div>
                    ))}

                    <div className="border-t pt-4">
                      <div className="flex justify-between items-center mb-4">
                        <h3>Total Amount</h3>
                        <p className="text-green-600">₹{cartTotal.toLocaleString()}</p>
                      </div>
                      <Button className="w-full" size="lg" onClick={handleCheckout}>
                        Proceed to Checkout
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12">
                    <ShoppingCart className="w-12 h-12 text-gray-400 mb-4" />
                    <p className="text-gray-600">Your cart is empty</p>
                    <p className="text-sm text-gray-500 mt-2">Browse crops and add items to your cart</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>My Orders</CardTitle>
                <CardDescription>Track your purchases</CardDescription>
              </CardHeader>
              <CardContent>
                {orders.length > 0 ? (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <Card key={order.id}>
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <div>
                              <CardTitle className="text-base">
                                Order #{order.id.slice(-8).toUpperCase()}
                              </CardTitle>
                              <CardDescription>{order.cropName} from {order.farmerName}</CardDescription>
                            </div>
                            <Badge
                              variant={
                                order.status === 'delivered' ? 'default' : 'secondary'
                              }
                            >
                              {order.status}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-gray-600">Quantity</p>
                              <p className="font-medium">{order.quantity} kg</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Amount</p>
                              <p className="font-medium text-green-600">
                                ₹{order.totalAmount.toLocaleString()}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Order Date</p>
                              <p className="font-medium">
                                {new Date(order.orderDate).toLocaleDateString()}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Payment</p>
                              <Badge variant="secondary">{order.paymentStatus}</Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Package className="w-12 h-12 text-gray-400 mb-4" />
                    <p className="text-gray-600">No orders yet</p>
                    <p className="text-sm text-gray-500 mt-2">Your orders will appear here</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Contact Farmer Dialog */}
      {selectedCrop && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>Contact Farmer</CardTitle>
                  <CardDescription>{selectedCrop.farmerName}</CardDescription>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedCrop(null)}>
                  <MessageCircle className="w-5 h-5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="font-medium mb-2">{selectedCrop.cropType}</p>
                <p className="text-sm text-gray-600">
                  {selectedCrop.quantity} {selectedCrop.unit} available at ₹{selectedCrop.pricePerUnit}/{selectedCrop.unit}
                </p>
              </div>

              <div className="space-y-2">
                <Button className="w-full" variant="outline">
                  <Phone className="w-4 h-4 mr-2" />
                  Call Farmer: +91 98765 43210
                </Button>
                <Button className="w-full" variant="outline">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Send Message
                </Button>
              </div>

              <Button
                className="w-full"
                onClick={() => {
                  addToCart(selectedCrop, 10);
                  setSelectedCrop(null);
                  alert('Added to cart');
                }}
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Add to Cart & Continue Shopping
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
