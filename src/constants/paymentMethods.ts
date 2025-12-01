export interface PaymentMethod {
  id: string;
  name: string;
  displayName: string;
  icon: string;
  description: string;
  schoolAccountName: string;
  schoolAccountNumber: string;
  qrCodeUrl?: string; // Optional QR code image URL
}

export const PAYMENT_METHODS: { [key: string]: PaymentMethod } = {
  instapay: {
    id: 'instapay',
    name: 'InstaPay',
    displayName: 'InstaPay Transfer',
    icon: '📱',
    description: 'Fast bank transfer via InstaPay',
    schoolAccountName: 'SCC E-Shop Account',
    schoolAccountNumber: '123456789012', // Example - update with real account
  },
  gcash: {
    id: 'gcash',
    name: 'GCash',
    displayName: 'GCash Wallet',
    icon: '💳',
    description: 'Mobile wallet payment via GCash',
    schoolAccountName: 'SCC E-Shop',
    schoolAccountNumber: '09123456789', // Example - update with real number
    qrCodeUrl: undefined, // Can add GCash QR code URL here
  },
  paymaya: {
    id: 'paymaya',
    name: 'PayMaya',
    displayName: 'PayMaya Wallet',
    icon: '💰',
    description: 'Digital wallet payment via PayMaya',
    schoolAccountName: 'SCC E-Shop Account',
    schoolAccountNumber: '09987654321', // Example - update with real number
  },
};

export const PAYMENT_METHOD_OPTIONS = Object.values(PAYMENT_METHODS).map((method) => ({
  label: method.displayName,
  value: method.id,
}));
