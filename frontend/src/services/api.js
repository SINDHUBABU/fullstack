import axios from 'axios';

const API_BASE_URL = 'http://localhost:8081/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Inject Bearer Token interceptor
api.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) {
      config.headers['Authorization'] = `Bearer ${user.token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: async (username, password) => {
    const response = await api.post('/auth/login', { username, password });
    return response.data;
  },
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },
  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },
  resetPassword: async (email, newPassword) => {
    const response = await api.post('/auth/reset-password', { email, newPassword });
    return response.data;
  },
};

export const artworksAPI = {
  getMarketplace: async (filters = {}) => {
    const response = await api.get('/public/artworks', { params: filters });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/public/artworks/${id}`);
    return response.data;
  },
  getTrending: async () => {
    const response = await api.get('/public/artworks/trending');
    return response.data;
  },
  getCategories: async () => {
    const response = await api.get('/public/categories');
    return response.data;
  },
  getRecommendations: async (id) => {
    const response = await api.get(`/public/artworks/${id}/recommendations`);
    return response.data;
  },
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/public/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  upload: async (artworkData) => {
    const response = await api.post('/artworks', artworkData);
    return response.data;
  },
  update: async (id, artworkData) => {
    const response = await api.put(`/artworks/${id}`, artworkData);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/artworks/${id}`);
    return response.data;
  },
  addReview: async (id, reviewData) => {
    const response = await api.post(`/artworks/${id}/reviews`, reviewData);
    return response.data;
  },
  getReviews: async (id) => {
    const response = await api.get(`/public/artworks/${id}/reviews`);
    return response.data;
  },
};

export const auctionsAPI = {
  getAuctions: async (activeOnly = false) => {
    const response = await api.get('/public/auctions', { params: { activeOnly } });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/public/auctions/${id}`);
    return response.data;
  },
  placeBid: async (auctionId, amount) => {
    const response = await api.post('/auctions/bid', { auctionId, amount });
    return response.data;
  },
  schedule: async (auctionData) => {
    const response = await api.post('/admin/auctions/schedule', auctionData);
    return response.data;
  },
};

export const cartAPI = {
  get: async () => {
    const response = await api.get('/cart');
    return response.data;
  },
  add: async (artworkId) => {
    const response = await api.post('/cart/add', { artworkId });
    return response.data;
  },
  remove: async (artworkId) => {
    const response = await api.delete(`/cart/remove/${artworkId}`);
    return response.data;
  },
  clear: async () => {
    const response = await api.delete('/cart/clear');
    return response.data;
  },
};

export const wishlistAPI = {
  get: async () => {
    const response = await api.get('/wishlist');
    return response.data;
  },
  add: async (artworkId) => {
    const response = await api.post('/wishlist/add', { artworkId });
    return response.data;
  },
  remove: async (artworkId) => {
    const response = await api.delete(`/wishlist/remove/${artworkId}`);
    return response.data;
  },
};

export const paymentAPI = {
  placeDirectOrder: async (artworkId, shippingAddress) => {
    const response = await api.post('/orders/direct', { artworkId, shippingAddress });
    return response.data;
  },
  checkout: async (paymentData) => {
    const response = await api.post('/payments/checkout', paymentData);
    return response.data;
  },
};

export const chatAPI = {
  getContacts: async () => {
    const response = await api.get('/chat/contacts');
    return response.data;
  },
  getHistory: async (contactId) => {
    const response = await api.get(`/chat/history/${contactId}`);
    return response.data;
  },
  sendMessage: async (receiverId, message) => {
    const response = await api.post('/chat/send', { receiverId, message });
    return response.data;
  },
  markRead: async (senderId) => {
    const response = await api.post(`/chat/read/${senderId}`);
    return response.data;
  },
};

export const notificationsAPI = {
  get: async () => {
    const response = await api.get('/notifications');
    return response.data;
  },
  getUnreadCount: async () => {
    const response = await api.get('/notifications/unread-count');
    return response.data;
  },
  markRead: async (id) => {
    const response = await api.post(`/notifications/${id}/read`);
    return response.data;
  },
  markAllRead: async () => {
    const response = await api.post('/notifications/read-all');
    return response.data;
  },
};

export const adminAPI = {
  getUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },
  toggleUserBlock: async (id) => {
    const response = await api.post(`/admin/users/${id}/toggle-block`);
    return response.data;
  },
  deleteUser: async (id) => {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
  },
  approveArtwork: async (id, approve) => {
    const response = await api.post(`/admin/artworks/${id}/approve`, null, { params: { approve } });
    return response.data;
  },
  removeArtwork: async (id) => {
    const response = await api.delete(`/admin/artworks/${id}`);
    return response.data;
  },
  createCategory: async (categoryData) => {
    const response = await api.post('/admin/categories', categoryData);
    return response.data;
  },
  getOrders: async () => {
    const response = await api.get('/admin/orders');
    return response.data;
  },
  getPayments: async () => {
    const response = await api.get('/admin/payments');
    return response.data;
  },
  getAnalytics: async () => {
    const response = await api.get('/admin/analytics');
    return response.data;
  },
  getActivities: async () => {
    const response = await api.get('/admin/activities');
    return response.data;
  },
};

export default api;
