import { create } from 'zustand';

export interface AuthProviderInfo {
  providerId: string;
  email?: string | null;
  displayName?: string | null;
}

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  providerData: AuthProviderInfo[];
  reload?: () => Promise<void>;
}

export type User = AuthUser;

export interface EventSettings {
  tempEventName: string;
  officialEventTitle: string;
  officialTitlePublished: boolean;
  eventDescription: string;
  eventDate: string;
  countdownTarget: string;
  clubInfo: string;
  collegeName: string;
  contactEmail: string;
  contactPhone: string;
  whatsappLink: string;
  authorizedDomains: string[];
  registrationOpen: boolean;
  sportRegistrationOpen: boolean;
  emailPasswordAuthEnabled: boolean;
}

export interface AppState {
  user: User | null;
  studentProfile: null;
  isAdmin: boolean;
  isLoading: boolean;
  profileFetchError: boolean;
  setUser: (user: User | null) => void;
  setIsAdmin: (isAdmin: boolean) => void;
  setIsLoading: (loading: boolean) => void;
  setAuthSession: (payload: {
    user: User | null;
    isAdmin: boolean;
    studentProfile?: null;
    profileFetchError?: boolean;
    isLoading?: boolean;
  }) => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  studentProfile: null,
  isAdmin: false,
  isLoading: true,
  profileFetchError: false,
  setUser: (user) => set({ user }),
  setIsAdmin: (isAdmin) => set({ isAdmin }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setAuthSession: ({ user, isAdmin, profileFetchError = false, isLoading = false }) =>
    set({
      user,
      isAdmin,
      studentProfile: null,
      profileFetchError,
      isLoading,
    }),
}));
