import { useState } from 'react';
import { User, Crop } from '../App';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { X, Upload, MapPin, TrendingUp, Info, Camera } from 'lucide-react';
import { marketPriceData } from '../lib/mockData';

interface AddCropDialogProps {
  user: User;
  onClose: () => void;
  onAdd: (crop: Crop) => void;
}

export function AddCropDialog({ user, onClose, onAdd }: AddCropDialogProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    cropType: '',
    category: 'vegetable' as 'vegetable' | 'fruit' | 'grain' | 'other',
    quantity: '',
    unit: 'kg',
    qualityGrade: 'A' as 'A' | 'B' | 'C',
    description: '',
    images: [] as string[],
  });

  const [priceData, setPriceData] = useState({
    marketMin: 0,
    marketMax: 0,
    suggested: 0,
    final: 0,
  });

  // Common crop types
  const cropTypes = [
    'Tomatoes', 'Onions', 'Potatoes', 'Rice (Basmati)', 'Rice (Non-Basmati)',
    'Wheat', 'Lady Finger', 'Cauliflower', 'Cabbage', 'Carrots',
    'Beans', 'Peas', 'Spinach', 'Mangoes', 'Bananas', 'Apples'
  ];

  const handleCropTypeChange = (value: string) => {
    setFormData({ ...formData, cropType: value });
    
    // Get market price data
    const cropKey = value.toLowerCase().split(' ')[0];
    const priceInfo = marketPriceData[cropKey as keyof typeof marketPriceData];
    
    if (priceInfo) {
      setPriceData({
        marketMin: priceInfo.min,
        marketMax: priceInfo.max,
        suggested: priceInfo.suggested,
        final: priceInfo.suggested,
      });
    } else {
      // Default price range if crop not in database
      setPriceData({
        marketMin: 20,
        marketMax: 30,
        suggested: 25,
        final: 25,
      });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      // Simulate image upload by creating object URLs
      const newImages = Array.from(files).map(file => URL.createObjectURL(file));
      setFormData({
        ...formData,
        images: [...formData.images, ...newImages].slice(0, 5), // Max 5 images
      });
    }
  };

  const removeImage = (index: number) => {
    setFormData({
      ...formData,
      images: formData.images.filter((_, i) => i !== index),
    });
  };

  const handleNext = () => {
    if (step === 1 && formData.cropType && formData.quantity) {
      setStep(2);
    } else if (step === 2 && formData.images.length > 0) {
      setStep(3);
    }
  };

  const handleSubmit = () => {
    const newCrop: Crop = {
      id: `crop-${Date.now()}`,
      farmerId: user.id,
      farmerName: user.name,
      farmerLocation: user.location || 'India',
      farmerRating: user.rating || 4.5,
      cropType: formData.cropType,
      category: formData.category,
      quantity: parseFloat(formData.quantity),
      unit: formData.unit,
      qualityGrade: formData.qualityGrade,
      pricePerUnit: priceData.final,
      marketPriceMin: priceData.marketMin,
      marketPriceMax: priceData.marketMax,
      suggestedPrice: priceData.suggested,
      images: formData.images.length > 0 ? formData.images : ['https://images.unsplash.com/photo-1594400315019-a03cc9acb85a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmVzaCUyMHZlZ2V0YWJsZXMlMjBtYXJrZXR8ZW58MXx8fHwxNzYyMjA1ODAwfDA&ixlib=rb-4.1.0&q=80&w=1080'],
      description: formData.description || `Fresh ${formData.cropType.toLowerCase()} from my farm`,
      dateAdded: new Date().toISOString().split('T')[0],
      status: 'available',
    };

    onAdd(newCrop);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <Card className="w-full max-w-2xl my-8">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>Add New Crop Listing</CardTitle>
              <CardDescription>Step {step} of 3</CardDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
          <div className="flex gap-2 mt-4">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`flex-1 h-2 rounded-full ${
                  s <= step ? 'bg-green-600' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Step 1: Basic Details */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="cropType">Crop Type *</Label>
                <Select value={formData.cropType} onValueChange={handleCropTypeChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select crop type" />
                  </SelectTrigger>
                  <SelectContent>
                    {cropTypes.map((crop) => (
                      <SelectItem key={crop} value={crop}>
                        {crop}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(v) => setFormData({ ...formData, category: v as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="vegetable">Vegetable</SelectItem>
                      <SelectItem value="fruit">Fruit</SelectItem>
                      <SelectItem value="grain">Grain</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="qualityGrade">Quality Grade</Label>
                  <Select
                    value={formData.qualityGrade}
                    onValueChange={(v) => setFormData({ ...formData, qualityGrade: v as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A">Grade A - Premium</SelectItem>
                      <SelectItem value="B">Grade B - Good</SelectItem>
                      <SelectItem value="C">Grade C - Average</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity Available *</Label>
                  <Input
                    id="quantity"
                    type="number"
                    placeholder="100"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unit">Unit</Label>
                  <Select
                    value={formData.unit}
                    onValueChange={(v) => setFormData({ ...formData, unit: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kg">Kilograms (kg)</SelectItem>
                      <SelectItem value="quintal">Quintal</SelectItem>
                      <SelectItem value="ton">Ton</SelectItem>
                      <SelectItem value="piece">Pieces</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Tell buyers about your crop quality, farming methods, etc."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
                <MapPin className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm text-blue-900">
                    <strong>Auto-detected Location:</strong> {user.location}
                  </p>
                  <p className="text-xs text-blue-700 mt-1">
                    Location will be automatically tagged to your listing
                  </p>
                </div>
              </div>

              <Button onClick={handleNext} className="w-full" disabled={!formData.cropType || !formData.quantity}>
                Continue to Upload Photos
              </Button>
            </div>
          )}

          {/* Step 2: Image Upload */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <Label>Crop Photos * (Upload 1-5 images)</Label>
                <p className="text-sm text-gray-500 mb-3">
                  Clear photos help customers trust your listing and get better prices
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {formData.images.map((img, index) => (
                  <div key={index} className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
                    <img src={img} alt={`Crop ${index + 1}`} className="w-full h-full object-cover" />
                    <button
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                {formData.images.length < 5 && (
                  <label className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-green-600 hover:bg-green-50 transition">
                    <Camera className="w-8 h-8 text-gray-400 mb-2" />
                    <span className="text-sm text-gray-600">Add Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={handleImageUpload}
                    />
                  </label>
                )}
              </div>

              <div className="flex items-start gap-2 p-3 bg-yellow-50 rounded-lg">
                <Info className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div className="text-sm text-yellow-900">
                  <strong>Photo Tips:</strong> Take photos in natural light, show multiple angles, include close-ups of quality
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                  Back
                </Button>
                <Button onClick={handleNext} className="flex-1" disabled={formData.images.length === 0}>
                  Continue to Pricing
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Price Selection */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  <h3 className="text-green-900">Current Market Price</h3>
                </div>
                <div className="grid grid-cols-3 gap-4 mb-3">
                  <div>
                    <p className="text-xs text-green-700">Minimum</p>
                    <p className="font-medium text-green-900">₹{priceData.marketMin}</p>
                  </div>
                  <div>
                    <p className="text-xs text-green-700">Maximum</p>
                    <p className="font-medium text-green-900">₹{priceData.marketMax}</p>
                  </div>
                  <div>
                    <p className="text-xs text-green-700">Average</p>
                    <p className="font-medium text-green-900">
                      ₹{Math.round((priceData.marketMin + priceData.marketMax) / 2)}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-green-700">
                  Updated today for {user.location} region
                </p>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className="text-blue-900">AI Suggested Price</h3>
                    <p className="text-xs text-blue-700">
                      Based on quality {formData.qualityGrade}, demand & transport
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-medium text-blue-900">₹{priceData.suggested}</p>
                    <p className="text-xs text-blue-700">per {formData.unit}</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full mt-2"
                  onClick={() => setPriceData({ ...priceData, final: priceData.suggested })}
                >
                  Use Suggested Price
                </Button>
              </div>

              <div className="space-y-2">
                <Label htmlFor="finalPrice">Set Your Final Price *</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
                  <Input
                    id="finalPrice"
                    type="number"
                    className="pl-8"
                    value={priceData.final}
                    onChange={(e) => setPriceData({ ...priceData, final: parseFloat(e.target.value) })}
                    min={priceData.marketMin}
                    max={priceData.marketMax * 1.5}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                    per {formData.unit}
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  You can adjust the price based on your judgment
                </p>
              </div>

              {priceData.final < priceData.marketMin && (
                <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                  <p className="text-sm text-orange-900">
                    ⚠️ Your price is below market minimum. You might get lower profits.
                  </p>
                </div>
              )}

              {priceData.final > priceData.marketMax * 1.2 && (
                <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                  <p className="text-sm text-orange-900">
                    ⚠️ Your price is significantly higher than market. Customers might not buy.
                  </p>
                </div>
              )}

              <div className="p-4 bg-gray-50 rounded-lg">
                <h3>Listing Summary</h3>
                <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                  <p className="text-gray-600">Crop:</p>
                  <p className="font-medium">{formData.cropType}</p>
                  <p className="text-gray-600">Quantity:</p>
                  <p className="font-medium">{formData.quantity} {formData.unit}</p>
                  <p className="text-gray-600">Quality:</p>
                  <p className="font-medium">Grade {formData.qualityGrade}</p>
                  <p className="text-gray-600">Your Price:</p>
                  <p className="font-medium text-green-600">₹{priceData.final}/{formData.unit}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                  Back
                </Button>
                <Button onClick={handleSubmit} className="flex-1">
                  Publish Listing
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
