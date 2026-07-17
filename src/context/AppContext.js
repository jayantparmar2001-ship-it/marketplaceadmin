import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config/env';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [activeBooking, setActiveBooking] = useState(null);
  const [categories, setCategories] = useState([]);
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [addresses, setAddresses] = useState([]);
  const [walletBalance, setWalletBalance] = useState(50);
  const [offers, setOffers] = useState([]);

  useEffect(() => {
    if (currentUser) {
      loadAddresses(currentUser.id);
    } else {
      setAddresses([]);
    }
  }, [currentUser]);

  const loadAddresses = async (userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/addresses/user/${userId}`);
      if (!response.ok) throw new Error('Failed to load addresses from backend');
      const data = await response.json();
      
      if (data && data.length > 0) {
        setAddresses(data);
      } else {
        const rawPhone = currentUser?.phone || '9876543210';
        const cleanPhone = rawPhone.replace(/^\+91\s*/, '').trim();
        const isValidPhone = cleanPhone.length === 10 && !isNaN(cleanPhone);
        const seedPhone = isValidPhone ? `+91 ${cleanPhone}` : '+91 9876543210';

        const defaultAddr = {
          houseNo: 'Flat 401, 4th Floor',
          building: 'GharSeva Residency, Block A',
          landmark: 'Near Central Park',
          label: 'home',
          receiverName: currentUser?.name || 'User',
          receiverPhone: seedPhone,
        };
        const seedResponse = await fetch(`${API_BASE_URL}/addresses/user/${userId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(defaultAddr)
        });
        if (seedResponse.ok) {
          const seeded = await seedResponse.json();
          setAddresses([seeded]);
        }
      }
    } catch (e) {
      console.error("Failed to load addresses from backend:", e);
    }
  };

  const addOrUpdateAddress = async (address) => {
    if (!currentUser) return { success: false, error: 'Not authenticated' };
    try {
      const payload = {
        ...address,
        id: (address.id && typeof address.id === 'number') ? address.id : null
      };

      const response = await fetch(`${API_BASE_URL}/addresses/user/${currentUser.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || 'Failed to save address to database');
      }

      await loadAddresses(currentUser.id);
      return { success: true };
    } catch (e) {
      console.error("Failed to save address to DB:", e);
      return { success: false, error: e.message };
    }
  };

  const deleteAddress = async (addressId) => {
    if (!currentUser) return { success: false, error: 'Not authenticated' };
    try {
      if (typeof addressId === 'string' && addressId.startsWith('addr_')) {
        const newList = addresses.filter(a => a.id !== addressId);
        setAddresses(newList);
        return { success: true };
      }

      const response = await fetch(`${API_BASE_URL}/addresses/${addressId}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete address from database');

      await loadAddresses(currentUser.id);
      return { success: true };
    } catch (e) {
      console.error("Failed to delete address from DB:", e);
      return { success: false, error: e.message };
    }
  };

  useEffect(() => {
    const init = async () => {
      const loadedCats = await fetchCategories();
      await loadStoredUser(loadedCats);
      await loadWalletBalance();
      await fetchOffers();
    };
    init();
  }, []);

  const loadStoredUser = async (loadedCats = categories) => {
    try {
      const storedUser = await AsyncStorage.getItem('@currentUser');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        setCurrentUser(user);
        
        try {
          const response = await fetch(`${API_BASE_URL}/auth/user/${user.id}`);
          if (response.ok) {
            const freshUser = await response.json();
            setCurrentUser(freshUser);
            await AsyncStorage.setItem('@currentUser', JSON.stringify(freshUser));
          }
        } catch (e) {
          console.error("Failed to refresh user profile from backend:", e);
        }

        if (user.isAvailable !== undefined) {
          fetchProviderBookings(user.id, loadedCats);
        } else {
          fetchUserBookings(user.id, loadedCats);
        }
      }
    } catch (error) {
      console.error("Failed to load user from storage:", error);
    } finally {
      setIsAuthLoading(false);
    }
  };

  const fetchOffers = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/offers`);
      if (response.ok) {
        const data = await response.json();
        setOffers(data);
        return data;
      }
    } catch (error) {
      console.error("Failed to fetch offers:", error);
    }
    return [];
  };

  const addOffer = async (text) => {
    try {
      const response = await fetch(`${API_BASE_URL}/offers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      if (response.ok) {
        await fetchOffers();
        return { success: true };
      }
    } catch (error) {
      console.error("Failed to add offer:", error);
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to add offer" };
  };

  const deleteOffer = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/offers/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        await fetchOffers();
        return { success: true };
      }
    } catch (error) {
      console.error("Failed to delete offer:", error);
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to delete offer" };
  };

  const fetchCategories = async (all = false) => {
    try {
      const response = await fetch(`${API_BASE_URL}/categories${all ? '?all=true' : ''}`);
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
        return data;
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    } finally {
      setIsCategoriesLoading(false);
    }
    return [];
  };

  // --- Auth ---
  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // The backend expects the user identifier in the "phone" field
        body: JSON.stringify({ phone: email }),
      });
      if (!response.ok) {
        return { success: false, error: "Invalid credentials or backend error" };
      }
      const user = await response.json();
      setCurrentUser(user);
      await AsyncStorage.setItem('@currentUser', JSON.stringify(user));
      fetchUserBookings(user.id);
      return { success: true, user };
    } catch (error) {
      console.error("Login failed:", error);
      return { success: false, error: "Network Error: Could not reach backend" };
    }
  };

  const register = async (name, email, phone, password, role) => {
    try {
      // Fallback: If backend doesn't support the new fields, just use login to register/auth
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: email }),
      });
      if (!response.ok) {
        return { success: false, error: "Backend failed to process request" };
      }
      const user = await response.json();
      setCurrentUser(user);
      await AsyncStorage.setItem('@currentUser', JSON.stringify(user));
      return { success: true, user };
    } catch (error) {
      console.error("Registration failed:", error);
      return { success: false, error: "Network Error: Could not reach backend" };
    }
  };

  const logout = async () => {
    setCurrentUser(null);
    setBookings([]);
    setActiveBooking(null);
    try {
      await AsyncStorage.removeItem('@currentUser');
    } catch (error) {
      console.error("Failed to clear storage:", error);
    }
  };

  const providerLogin = async (email, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/pro/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        return { success: false, error: "Invalid credentials" };
      }
      const user = await response.json();
      setCurrentUser(user);
      await AsyncStorage.setItem('@currentUser', JSON.stringify(user));
      fetchProviderBookings(user.id);
      return { success: true, user };
    } catch (error) {
      console.error("Provider login failed:", error);
      return { success: false, error: "Network Error: Could not reach backend" };
    }
  };

  const updateProviderStatus = async (proId, isAvailable) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/${proId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable }),
      });
      if (response.ok) {
        const updatedPro = await response.json();
        setCurrentUser(updatedPro);
        await AsyncStorage.setItem('@currentUser', JSON.stringify(updatedPro));
        return { success: true };
      }
      return { success: false, error: "Failed to update status" };
    } catch (error) {
      console.error("Failed to update status:", error);
      return { success: false, error: "Network Error" };
    }
  };

  const registerPendingProvider = async (name, email) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/pro/register-pending`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      });
      if (response.ok) {
        return { success: true };
      }
      const errorMsg = await response.text();
      try {
        const errorJson = JSON.parse(errorMsg);
        return { success: false, error: errorJson.message || errorJson.error || "Failed to register" };
      } catch (e) {
        return { success: false, error: errorMsg || "Failed to register" };
      }
    } catch (error) {
      console.error("registerPendingProvider failed:", error);
      return { success: false, error: "Network Error" };
    }
  };

  const registerCustomer = async (name, email, phone) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone }),
      });
      if (response.ok) {
        return { success: true };
      }
      const errorMsg = await response.text();
      try {
        const errorJson = JSON.parse(errorMsg);
        return { success: false, error: errorJson.message || errorJson.error || "Failed to register" };
      } catch (e) {
        return { success: false, error: errorMsg || "Failed to register" };
      }
    } catch (error) {
      console.error("registerCustomer failed:", error);
      return { success: false, error: "Network Error" };
    }
  };

  const fetchPendingProviders = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/pending`);
      if (response.ok) {
        return await response.json();
      }
      return [];
    } catch (error) {
      console.error("fetchPendingProviders failed:", error);
      return [];
    }
  };

  const approveProvider = async (proId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/${proId}/approve`, {
        method: 'PUT',
      });
      if (response.ok) {
        return { success: true };
      }
      return { success: false, error: "Failed to approve provider" };
    } catch (error) {
      console.error("approveProvider failed:", error);
      return { success: false, error: "Network Error" };
    }
  };

  const softDeleteProvider = async (proId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/${proId}/soft-delete`, {
        method: 'PUT',
      });
      if (response.ok) {
        return { success: true };
      }
      const error = await response.text();
      return { success: false, error };
    } catch (e) {
      console.error('softDeleteProvider error:', e);
      return { success: false, error: e.message };
    }
  };

  const suspendProvider = async (proId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/${proId}/suspend`, {
        method: 'PUT',
      });
      if (response.ok) {
        return { success: true };
      }
      const error = await response.text();
      return { success: false, error };
    } catch (e) {
      console.error('suspendProvider error:', e);
      return { success: false, error: e.message };
    }
  };

  const activateProvider = async (proId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/${proId}/activate`, {
        method: 'PUT',
      });
      if (response.ok) {
        return { success: true };
      }
      const error = await response.text();
      return { success: false, error };
    } catch (e) {
      console.error('activateProvider error:', e);
      return { success: false, error: e.message };
    }
  };

  const addCategoryMapping = async (proId, categoryId, serviceItemId) => {
    try {
      const payload = { categoryId, serviceItemId };
      const response = await fetch(`${API_BASE_URL}/pros/${proId}/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        return { success: true };
      }
      const error = await response.text();
      return { success: false, error };
    } catch (e) {
      console.error('addCategoryMapping error:', e);
      return { success: false, error: e.message };
    }
  };

  const fetchCategoryMappings = async (proId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/${proId}/categories`);
      if (response.ok) {
        return await response.json();
      }
      return [];
    } catch (e) {
      console.error('fetchCategoryMappings error:', e);
      return [];
    }
  };

  const deleteCategoryMapping = async (mappingId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/categories/${mappingId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        return { success: true };
      }
      const error = await response.text();
      return { success: false, error };
    } catch (e) {
      console.error('deleteCategoryMapping error:', e);
      return { success: false, error: e.message };
    }
  };

  const rejectProvider = async (proId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/${proId}/reject`, {
        method: 'DELETE',
      });
      if (response.ok) {
        return { success: true };
      }
      return { success: false, error: "Failed to reject provider" };
    } catch (error) {
      console.error("rejectProvider failed:", error);
      return { success: false, error: "Network Error" };
    }
  };

  const demoLogin = () => {
    const demoUser = {
      id: 9999,
      name: "Demo User",
      email: "demo@example.com",
      phone: "+1234567890",
      avatarColor: "#6C63FF",
      address: "123 Demo Street, Silicon Valley"
    };
    setCurrentUser(demoUser);
    // Add a dummy active booking for demo
    const dummyBooking = {
      id: "demo-booking-1",
      categoryId: "cleaning",
      categoryIcon: "🧹",
      categoryColor: "#FF6B6B",
      serviceName: "Deep Home Cleaning",
      status: "active",
      pro: {
        name: "Alex Smith",
        rating: 4.9,
        eta: "10 mins",
        color: "#4CAF50"
      },
      price: 1500,
      address: demoUser.address
    };
    
    // Save demo user so it persists
    AsyncStorage.setItem('@currentUser', JSON.stringify(demoUser)).catch(console.error);
    
    setBookings([dummyBooking]);
    setActiveBooking(dummyBooking);
  };

  // --- Booking ---
  const fetchUserBookings = async (userId, cats = categories) => {
    try {
      // Check if current user is a provider (has isAvailable property)
      if (currentUser && currentUser.isAvailable !== undefined) {
          return fetchProviderBookings(userId, cats);
      }
      const response = await fetch(`${API_BASE_URL}/bookings/user/${userId}`);
      if (response.ok) {
        const data = await response.json();
        const mappedData = data.map(b => ({
          ...b,
          status: b.status.toLowerCase(),
          // we need to look up category details for rendering
          categoryIcon: cats.find(c => c.id == b.categoryId)?.icon || '🔧',
          categoryColor: cats.find(c => c.id == b.categoryId)?.color || '#339AF0',
          serviceName: cats.find(c => c.id == b.categoryId)?.services.find(s => s.id == b.serviceId)?.name || b.categoryId
        }));
        setBookings(mappedData);
        const active = mappedData.find(b => {
          if (b.status === 'searching') {
            if (b.createdAt) {
              const ageMs = Date.now() - new Date(b.createdAt).getTime();
              return ageMs < 3 * 60 * 1000; // 3 minutes expiration limit
            }
            return false;
          }
          return b.status === 'active' || b.status === 'in_progress';
        });
        setActiveBooking(active || null);
      }
    } catch (error) {
      console.error("Failed to fetch bookings:", error);
    }
  };

  const fetchProviderBookings = async (proId, cats = categories) => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/pro/${proId}`);
      if (response.ok) {
        const data = await response.json();
        const mappedData = data.map(b => ({
          ...b,
          status: b.status.toLowerCase(),
          categoryIcon: cats.find(c => c.id == b.categoryId)?.icon || '🔧',
          categoryColor: cats.find(c => c.id == b.categoryId)?.color || '#339AF0',
          serviceName: cats.find(c => c.id == b.categoryId)?.services.find(s => s.id == b.serviceId)?.name || b.categoryId
        }));
        setBookings(mappedData);
      }
    } catch (error) {
      console.error("Failed to fetch provider bookings:", error);
    }
  };

  const fetchAvailableBookings = async (proId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/available?proId=${proId}`);
      if (response.ok) {
        return await response.json();
      }
      return [];
    } catch (error) {
      console.error("Failed to fetch available bookings:", error);
      return [];
    }
  };

  const startBooking = async (bookingId, proId, otp) => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/start?proId=${proId}&otp=${otp}`, {
        method: 'POST'
      });
      if (response.ok) {
        const data = await response.json();
        // refresh bookings
        if (proId) {
          fetchProviderBookings(proId, categories);
        } else if (currentUser?.isAvailable !== undefined) {
          fetchProviderBookings(currentUser.id, categories);
        }
        return { success: true, booking: data };
      } else {
        try {
          const errorData = await response.json();
          return { success: false, error: errorData.message || 'Invalid OTP' };
        } catch (e) {
          const errText = await response.text();
          return { success: false, error: errText || 'Invalid OTP' };
        }
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const completeBooking = async (bookingId, proId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/complete`, {
        method: 'POST'
      });
      if (response.ok) {
        const data = await response.json();
        // refresh bookings
        if (proId) {
          fetchProviderBookings(proId, categories);
        } else if (currentUser) {
          fetchUserBookings(currentUser.id, categories);
        }
        return { success: true, booking: data };
      } else {
        try {
          const errorData = await response.json();
          return { success: false, error: errorData.message || 'Failed to complete job' };
        } catch (e) {
          const errText = await response.text();
          return { success: false, error: errText || 'Failed to complete job' };
        }
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const rateBooking = async (bookingId, rating, feedback) => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/rate?rating=${rating}&feedback=${encodeURIComponent(feedback || '')}`, {
        method: 'POST'
      });
      if (response.ok) {
        const data = await response.json();
        if (currentUser) {
          fetchUserBookings(currentUser.id, categories);
        }
        return { success: true, booking: data };
      } else {
        return { success: false, error: 'Failed to submit rating' };
      }
    } catch (error) {
      console.error("Failed to rate booking:", error);
      return { success: false, error: error.message };
    }
  };

  const acceptBooking = async (bookingId, proId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/accept?proId=${proId}`, {
        method: 'PATCH'
      });
      if (response.ok) {
        // Refetch provider's bookings
        fetchProviderBookings(proId);
        return { success: true };
      }
      return { success: false, error: "Failed to accept booking. It may have been taken." };
    } catch (error) {
      console.error("Failed to accept booking:", error);
      return { success: false, error: "Network Error" };
    }
  };

  const fetchBookingById = async (bookingId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}`);
      if (response.ok) {
        return await response.json();
      }
      return null;
    } catch (error) {
      console.error("Failed to fetch booking details:", error);
      return null;
    }
  };

  const deleteCategory = async (categoryId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/categories/${categoryId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        fetchCategories();
        return { success: true };
      }
      return { success: false, error: 'Failed' };
    } catch (error) {
      console.error("Failed to delete category:", error);
      return { success: false, error: error.message };
    }
  };

  const deleteService = async (serviceId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/services/${serviceId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        fetchCategories();
        return { success: true };
      }
      return { success: false, error: 'Failed' };
    } catch (error) {
      console.error("Failed to delete service:", error);
      return { success: false, error: error.message };
    }
  };

  const createBooking = async ({ category, service, scheduledDate, scheduledTime, duration, address, notes }) => {
    const price = service.unit === 'hr' && duration ? service.price * duration : service.price;

    const payload = {
      user: { id: currentUser.id },
      categoryId: category.id,
      serviceId: service.id,
      type: scheduledDate ? 'SCHEDULED' : 'INSTANT',
      scheduledDate: scheduledDate || null,
      scheduledTime: scheduledTime || null,
      duration: duration || null,
      price,
      address: address || currentUser.address,
      notes
    };

    console.log("createBooking received params:", { category, service, scheduledDate, scheduledTime, duration, address, notes });
    console.log("createBooking generated payload:", payload);

    try {
      const response = await fetch(`${API_BASE_URL}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Booking server error response:", errorText);
        throw new Error(errorText || `Server returned status ${response.status}`);
      }

      const newBooking = await response.json();

      if (!newBooking || !newBooking.status) {
        console.error("Invalid booking response:", newBooking);
        throw new Error("Invalid response: Booking status is missing");
      }

      const enhancedBooking = {
        ...newBooking,
        status: String(newBooking.status).toLowerCase(),
        categoryIcon: category.icon,
        categoryColor: category.color,
        serviceName: service.name,
      };

      setBookings(prev => [enhancedBooking, ...prev]);

      if (!scheduledDate) {
        setActiveBooking(enhancedBooking);
      }
      return enhancedBooking;
    } catch (error) {
      console.error("Failed to create booking:", error);
      throw error;
    }
  };

  const cancelBooking = async (bookingId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/cancel`, {
        method: 'PATCH',
      });
      if (response.ok) {
        setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'cancelled' } : b));
        if (activeBooking?.id === bookingId) setActiveBooking(null);
      }
    } catch (error) {
      console.error("Failed to cancel booking:", error);
    }
  };

  const updateBookingStatus = async (bookingId, status) => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/status?status=${status.toUpperCase()}`, {
        method: 'PATCH',
      });
      if (response.ok) {
        const updated = await response.json();
        setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: updated.status } : b));
        return { success: true };
      }
      return { success: false, error: 'Failed to update booking status' };
    } catch (error) {
      console.error("Failed to update booking status:", error);
      return { success: false, error: error.message };
    }
  };



  const updateProviderProfile = async (proId, profileData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pros/${proId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
      });
      if (response.ok) {
        const updatedPro = await response.json();
        setCurrentUser(prev => ({ ...prev, ...updatedPro }));
        await AsyncStorage.setItem('@currentUser', JSON.stringify({ ...currentUser, ...updatedPro }));
        return { success: true, user: updatedPro };
      }
      const errText = await response.text();
      return { success: false, error: errText || "Failed to update profile." };
    } catch (error) {
      console.error("Failed to update provider profile:", error);
      return { success: false, error: "Network Error" };
    }
  };

  const requestBookingOTP = async (email) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (response.ok) {
        return { success: true };
      }
      return { success: false, error: "Failed to send OTP" };
    } catch (error) {
      console.error("Failed to request OTP:", error);
      return { success: false, error: error.message };
    }
  };

  const updateProfilePic = async (file) => {
    if (!currentUser) return { success: false, error: 'Not authenticated' };
    try {
      const data = new FormData();
      data.append('image', file);

      const response = await fetch(`${API_BASE_URL}/auth/user/${currentUser.id}/profile-pic`, {
        method: 'POST',
        body: data
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || 'Failed to upload profile picture');
      }

      const updatedUser = await response.json();
      setCurrentUser(updatedUser);
      await AsyncStorage.setItem('@currentUser', JSON.stringify(updatedUser));
      return { success: true, user: updatedUser };
    } catch (e) {
      console.error("Failed to upload profile picture:", e);
      return { success: false, error: e.message };
    }
  };

  const updateCustomerProfile = async (profileData) => {
    if (!currentUser) return { success: false, error: 'Not authenticated' };
    try {
      const updatedUser = {
        ...currentUser,
        name: `${profileData.firstName} ${profileData.lastName}`.trim(),
        phone: profileData.phone,
        email: profileData.email,
      };
      setCurrentUser(updatedUser);
      await AsyncStorage.setItem('@currentUser', JSON.stringify(updatedUser));
      return { success: true, user: updatedUser };
    } catch (e) {
      console.error("Failed to update profile:", e);
      return { success: false, error: e.message };
    }
  };

  const loadWalletBalance = async () => {
    try {
      const stored = await AsyncStorage.getItem('@walletBalance');
      if (stored) {
        setWalletBalance(parseFloat(stored));
      }
    } catch (e) {
      console.error("Failed to load wallet balance:", e);
    }
  };

  const addToWallet = async (amount) => {
    try {
      const newBalance = walletBalance + parseFloat(amount);
      setWalletBalance(newBalance);
      await AsyncStorage.setItem('@walletBalance', newBalance.toString());
      return { success: true, balance: newBalance };
    } catch (e) {
      console.error("Failed to add to wallet:", e);
      return { success: false, error: e.message };
    }
  };

  const verifyBookingOTP = async (email, otp, latitude = null, longitude = null, name = null) => {
    try {
      const payload = { email, otp };
      if (latitude !== null && longitude !== null) {
        payload.latitude = latitude.toString();
        payload.longitude = longitude.toString();
      }
      if (name !== null) {
        payload.name = name;
      }
      const response = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        const user = await response.json();
        setCurrentUser(user);
        await AsyncStorage.setItem('@currentUser', JSON.stringify(user));
        fetchUserBookings(user.id);
        return { success: true, user };
      }
      return { success: false, error: "Invalid OTP" };
    } catch (error) {
      console.error("Failed to verify OTP:", error);
      return { success: false, error: error.message };
    }
  };

  // Helper getters
  const getUpcomingBookings = () => bookings.filter(b => {
    const s = b.status?.toLowerCase();
    return s === 'upcoming' || s === 'active' || s === 'in_progress';
  });
  const getPastBookings = () => bookings.filter(b => {
    const s = b.status?.toLowerCase();
    return s === 'completed' || s === 'cancelled';
  });

  return (
    <AppContext.Provider value={{
      currentUser, isAuthLoading, login, register, logout, demoLogin,
      providerLogin, updateProviderStatus, fetchProviderBookings,
      registerPendingProvider, fetchPendingProviders, approveProvider, rejectProvider, softDeleteProvider, suspendProvider, activateProvider, addCategoryMapping, fetchCategoryMappings, deleteCategoryMapping,
      registerCustomer,
      fetchAvailableBookings, acceptBooking, fetchBookingById,
      bookings, activeBooking, fetchUserBookings,
      createBooking, cancelBooking, updateBookingStatus, requestBookingOTP, verifyBookingOTP,
      startBooking, completeBooking, updateProviderProfile, rateBooking,
      getUpcomingBookings, getPastBookings,
      categories, isCategoriesLoading, fetchCategories,
      deleteCategory, deleteService,
      addresses, addOrUpdateAddress, deleteAddress,
      updateProfilePic, updateCustomerProfile,
      walletBalance, addToWallet,
      offers, addOffer, deleteOffer
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
