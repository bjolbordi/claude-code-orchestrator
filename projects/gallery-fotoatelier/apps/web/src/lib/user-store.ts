import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { generateId } from './slug-utils';
import type { User, UserNotification, BilingualText } from '@/types';

// Simple hash function that works over HTTP (no Web Crypto API required)
function hashPassword(password: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < password.length; i++) {
    const ch = password.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

interface UserState {
  currentUser: User | null;
  users: User[];
  guestWishlist: string[];

  register: (data: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    birthDate?: string;
    password: string;
    address?: User['address'];
  }) => User | null;

  login: (email: string, password: string) => boolean;
  logout: () => void;

  updateProfile: (updates: Partial<Pick<User, 'firstName' | 'lastName' | 'email' | 'phone' | 'birthDate' | 'address' | 'shippingAddress' | 'billingAddress'>>) => void;
  changePassword: (oldPassword: string, newPassword: string) => boolean;

  toggleWishlist: (artworkId: string) => void;
  isInWishlist: (artworkId: string) => boolean;

  toggleGuestWishlist: (artworkId: string) => void;
  isInGuestWishlist: (artworkId: string) => boolean;

  requestPasswordReset: (email: string) => { token: string; userName: string } | null;
  resetPassword: (email: string, token: string, newPassword: string) => boolean;

  addNotification: (userId: string, notification: { type: UserNotification['type']; orderId?: string; orderLabel?: string; conversationId?: string; message: BilingualText }) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;

  getUsers: () => User[];
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users: [],
      guestWishlist: [],

      register: (data) => {
        const state = get();
        if (state.users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
          return null;
        }

        const now = new Date().toISOString();
        const passwordHash = hashPassword(data.password);
        const guestWl = get().guestWishlist;
        const user: User = {
          _id: generateId(),
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email.toLowerCase(),
          phone: data.phone,
          birthDate: data.birthDate,
          passwordHash,
          address: data.address,
          wishlist: [...guestWl],
          createdAt: now,
          updatedAt: now,
        };

        set((s) => ({
          users: [...s.users, user],
          currentUser: user,
          guestWishlist: [],
        }));
        return user;
      },

      login: (email, password) => {
        const state = get();
        const user = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
        if (!user) return false;

        const hash = hashPassword(password);
        if (hash !== user.passwordHash) return false;

        // Merge guest wishlist into user's wishlist
        const guestWl = get().guestWishlist;
        if (guestWl.length > 0) {
          const merged = Array.from(new Set([...user.wishlist, ...guestWl]));
          const updated = { ...user, wishlist: merged, updatedAt: new Date().toISOString() };
          set((s) => ({
            currentUser: updated,
            users: s.users.map((u) => (u._id === updated._id ? updated : u)),
            guestWishlist: [],
          }));
        } else {
          set({ currentUser: user });
        }
        return true;
      },

      logout: () => {
        set({ currentUser: null });
      },

      updateProfile: (updates) => {
        const state = get();
        if (!state.currentUser) return;

        const now = new Date().toISOString();
        const updated = { ...state.currentUser, ...updates, updatedAt: now };

        set((s) => ({
          currentUser: updated,
          users: s.users.map((u) => (u._id === updated._id ? updated : u)),
        }));
      },

      changePassword: (oldPassword, newPassword) => {
        const state = get();
        if (!state.currentUser) return false;

        const oldHash = hashPassword(oldPassword);
        if (oldHash !== state.currentUser.passwordHash) return false;

        const newHash = hashPassword(newPassword);
        const now = new Date().toISOString();
        const updated = { ...state.currentUser, passwordHash: newHash, updatedAt: now };

        set((s) => ({
          currentUser: updated,
          users: s.users.map((u) => (u._id === updated._id ? updated : u)),
        }));
        return true;
      },

      toggleWishlist: (artworkId) => {
        const state = get();
        if (!state.currentUser) return;

        const wishlist = state.currentUser.wishlist.includes(artworkId)
          ? state.currentUser.wishlist.filter((id) => id !== artworkId)
          : [...state.currentUser.wishlist, artworkId];

        const now = new Date().toISOString();
        const updated = { ...state.currentUser, wishlist, updatedAt: now };

        set((s) => ({
          currentUser: updated,
          users: s.users.map((u) => (u._id === updated._id ? updated : u)),
        }));
      },

      isInWishlist: (artworkId) => {
        const state = get();
        return state.currentUser?.wishlist.includes(artworkId) ?? false;
      },

      toggleGuestWishlist: (artworkId) => {
        set((s) => ({
          guestWishlist: s.guestWishlist.includes(artworkId)
            ? s.guestWishlist.filter((id) => id !== artworkId)
            : [...s.guestWishlist, artworkId],
        }));
      },

      isInGuestWishlist: (artworkId) => {
        return get().guestWishlist.includes(artworkId);
      },

      requestPasswordReset: (email) => {
        const state = get();
        const user = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
        if (!user) return null;

        // Generate reset token
        const token = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2) + Date.now().toString(36);
        const tokenHash = hashPassword(token);
        const expires = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour

        const updated = { ...user, resetPasswordToken: tokenHash, resetPasswordExpires: expires, updatedAt: new Date().toISOString() };
        set((s) => ({
          users: s.users.map((u) => (u._id === updated._id ? updated : u)),
          currentUser: s.currentUser && s.currentUser._id === updated._id ? updated : s.currentUser,
        }));

        return { token, userName: user.firstName };
      },

      resetPassword: (email, token, newPassword) => {
        const state = get();
        const user = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
        if (!user) return false;

        // Verify token
        if (!user.resetPasswordToken || !user.resetPasswordExpires) return false;
        if (new Date(user.resetPasswordExpires) < new Date()) return false;

        const tokenHash = hashPassword(token);
        if (tokenHash !== user.resetPasswordToken) return false;

        // Update password and clear reset token
        const newHash = hashPassword(newPassword);
        const now = new Date().toISOString();
        const updated = {
          ...user,
          passwordHash: newHash,
          resetPasswordToken: undefined,
          resetPasswordExpires: undefined,
          updatedAt: now,
        };

        set((s) => ({
          users: s.users.map((u) => (u._id === updated._id ? updated : u)),
          currentUser: s.currentUser && s.currentUser._id === updated._id ? updated : s.currentUser,
        }));
        return true;
      },

      addNotification: (userId, notification) => {
        const now = new Date().toISOString();
        const newNotif: UserNotification = {
          _id: generateId(),
          ...notification,
          read: false,
          createdAt: now,
        };
        set((s) => {
          const users = s.users.map((u) => {
            if (u._id !== userId) return u;
            return { ...u, notifications: [newNotif, ...(u.notifications ?? [])], updatedAt: now };
          });
          const currentUser = s.currentUser && s.currentUser._id === userId
            ? { ...s.currentUser, notifications: [newNotif, ...(s.currentUser.notifications ?? [])], updatedAt: now }
            : s.currentUser;
          return { users, currentUser };
        });
      },

      markNotificationRead: (notificationId) => {
        set((s) => {
          if (!s.currentUser) return s;
          const notifications = (s.currentUser.notifications ?? []).map((n) =>
            n._id === notificationId ? { ...n, read: true } : n,
          );
          const updated = { ...s.currentUser, notifications };
          return {
            currentUser: updated,
            users: s.users.map((u) => (u._id === updated._id ? updated : u)),
          };
        });
      },

      markAllNotificationsRead: () => {
        set((s) => {
          if (!s.currentUser) return s;
          const notifications = (s.currentUser.notifications ?? []).map((n) => ({ ...n, read: true }));
          const updated = { ...s.currentUser, notifications };
          return {
            currentUser: updated,
            users: s.users.map((u) => (u._id === updated._id ? updated : u)),
          };
        });
      },

      getUsers: () => {
        return get().users;
      },
    }),
    {
      name: 'gallery-user-v2',
      partialize: (state) => ({
        currentUser: state.currentUser,
        users: state.users,
        guestWishlist: state.guestWishlist,
      }),
    },
  ),
);
