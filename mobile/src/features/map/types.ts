export type MapCategory = 'all' | 'petrol' | 'garage' | 'ev' | 'tow';

export type FuelPrice = {
  type: 'Petrol' | 'Diesel' | 'CNG' | 'Speed';
  price: string;
};

export type MapPlace = {
  id: string;
  name: string;
  brand: string;
  category: 'petrol' | 'garage' | 'ev' | 'tow';
  categoryLabel: string;
  icon: string;
  rating: number;
  reviewCount: number;
  distanceKm: number;
  etaMinutes: number;
  isOpen: boolean;
  openTimeText: string;
  address: string;
  phoneNumber: string;
  coordinates: {
    lat: number;
    lng: number;
    // Normalized x, y coordinates (0 to 100) on our interactive map canvas
    mapX: number;
    mapY: number;
  };
  features: string[];
  fuelPrices?: FuelPrice[];
  garageServices?: string[];
};
