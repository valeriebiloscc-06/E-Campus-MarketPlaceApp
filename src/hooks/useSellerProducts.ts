import { useState, useCallback, useEffect } from 'react';
import { database } from '../services/firebase';
import { ref, push, update, get, onValue, set } from 'firebase/database';
import { useAuth } from '../services/authContext';

// Cloudinary configuration
const CLOUDINARY_CLOUD_NAME = 'dirc4eqom';
const CLOUDINARY_UPLOAD_PRESET = 'ecampus_marketplace';
export interface SellerProduct {
  id: string;
  sellerId: string;
  sellerName: string;
  name: string;
  category: string;
  price: number;
  description: string;
  condition: 'like-new' | 'good' | 'fair' | 'poor';
  imageUrl: string;
  status: 'pending' | 'approved' | 'rejected'; // pending = awaiting admin review
  createdAt: number;
  rejectionReason?: string;
  views?: number;
  sold?: boolean;
}

export const useSellerProducts = () => {
  const { user, userProfile } = useAuth();
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all seller's products
  useEffect(() => {
    if (!user?.uid) return;

    setLoading(true);
    const productsRef = ref(database, `seller_products/${user.uid}`);

    const unsubscribe = onValue(
      productsRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          const productsList: SellerProduct[] = Object.keys(data).map((key) => ({
            id: key,
            ...data[key],
          }));
          setProducts(productsList);
        } else {
          setProducts([]);
        }
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  // Add a new product with image
  const addProduct = useCallback(
    async (
      name: string,
      category: string,
      price: number,
      description: string,
      condition: 'like-new' | 'good' | 'fair' | 'poor',
      imageUri: string
    ) => {
      if (!user?.uid || !userProfile?.name) {
        setError('User not authenticated');
        return false;
      }

      try {
        setLoading(true);
        const timestamp = Date.now();

        // Upload image to Cloudinary
        let imageUrl = '';
        try {
          const response = await fetch(imageUri);
          if (!response.ok) {
            throw new Error(`Failed to fetch image: ${response.status}`);
          }
          const blob = await response.blob();

          // Create FormData for Cloudinary upload
          const formData = new FormData();
          formData.append('file', blob as any);
          formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
          formData.append('folder', `ecampus/${user.uid}`);
          formData.append('tags', `seller_product,${category}`);

          console.log('Uploading to Cloudinary...');
          const uploadResponse = await fetch(
            `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
            {
              method: 'POST',
              body: formData,
            }
          );

          if (!uploadResponse.ok) {
            throw new Error(`Cloudinary upload failed: ${uploadResponse.status}`);
          }

          const uploadData = await uploadResponse.json();
          imageUrl = uploadData.secure_url;
          console.log('Cloudinary upload successful:', imageUrl);
        } catch (uploadError: any) {
          console.warn('Cloudinary upload failed:', {
            message: uploadError.message,
            errorFull: uploadError
          });
          // Fallback: store the local URI if cloud upload fails
          imageUrl = imageUri;
          console.log('Using fallback local URI for image');
        }

        // Create product object
        const productData = {
          sellerId: user.uid,
          sellerName: userProfile.name,
          name,
          category,
          price,
          description,
          condition,
          imageUrl,
          status: 'pending', // Products need admin approval
          createdAt: timestamp,
          views: 0,
          sold: false,
        };

        // Add product to database
        const productsRef = ref(database, `seller_products/${user.uid}`);
        const newProductRef = await push(productsRef, productData);

        // Also add to products_pending for admin review
        const pendingRef = ref(database, `products_pending/${newProductRef.key}`);
        await set(pendingRef, {
          ...productData,
          productId: newProductRef.key,
        });

        setError(null);
        return true;
      } catch (err: any) {
        setError(err.message);
        console.error('Error adding product:', err);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [user?.uid, userProfile?.name]
  );

  // Approve product (admin only)
  const approveProduct = useCallback(
    async (sellerId: string, productId: string) => {
      try {
        // Update product status
        const productRef = ref(database, `seller_products/${sellerId}/${productId}`);
        await update(productRef, {
          status: 'approved',
        });

        // Move from pending to approved
        const pendingRef = ref(database, `products_pending/${productId}`);
        await update(pendingRef, {
          status: 'approved',
        });

        // Also add to approved_products for marketplace display
        const approvedRef = ref(database, `products_approved/${productId}`);
        const productSnapshot = await get(productRef);
        if (productSnapshot.exists()) {
          await set(approvedRef, {
            ...productSnapshot.val(),
            productId,
          });
        }

        setError(null);
        return true;
      } catch (err: any) {
        setError(err.message);
        console.error('Error approving product:', err);
        return false;
      }
    },
    []
  );

  // Reject product (admin only)
  const rejectProduct = useCallback(
    async (sellerId: string, productId: string, rejectionReason: string) => {
      try {
        // Update product status
        const productRef = ref(database, `seller_products/${sellerId}/${productId}`);
        await update(productRef, {
          status: 'rejected',
          rejectionReason,
        });

        // Remove from pending
        const pendingRef = ref(database, `products_pending/${productId}`);
        await update(pendingRef, {
          status: 'rejected',
          rejectionReason,
        });

        setError(null);
        return true;
      } catch (err: any) {
        setError(err.message);
        console.error('Error rejecting product:', err);
        return false;
      }
    },
    []
  );

  // Delete product
  const deleteProduct = useCallback(
    async (productId: string) => {
      if (!user?.uid) {
        setError('User not authenticated');
        return false;
      }

      try {
        const productRef = ref(database, `seller_products/${user.uid}/${productId}`);
        await update(productRef, {
          sold: true,
        });

        setError(null);
        return true;
      } catch (err: any) {
        setError(err.message);
        console.error('Error deleting product:', err);
        return false;
      }
    },
    [user?.uid]
  );

  // Get pending products (for admin)
  const getPendingProducts = useCallback(async () => {
    try {
      const pendingRef = ref(database, 'products_pending');
      const snapshot = await get(pendingRef);
      if (snapshot.exists()) {
        const data = snapshot.val();
        return Object.keys(data)
          .map((key) => ({
            id: key,
            ...data[key],
          }))
          .filter((p) => p.status === 'pending');
      }
      return [];
    } catch (err: any) {
      console.error('Error fetching pending products:', err);
      return [];
    }
  }, []);

  return {
    products,
    loading,
    error,
    addProduct,
    approveProduct,
    rejectProduct,
    deleteProduct,
    getPendingProducts,
  };
};
