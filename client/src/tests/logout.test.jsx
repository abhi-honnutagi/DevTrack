import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Header } from '../components/layout/Header';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { getMeRequest, logoutRequest } from '../services/authService';

const { mockGetMeRequest, mockLogoutRequest, mockGetNotifications } = vi.hoisted(() => ({
  mockGetMeRequest: vi.fn(),
  mockLogoutRequest: vi.fn(),
  mockGetNotifications: vi.fn()
}));

vi.mock('../services/authService', () => ({
  getMeRequest: mockGetMeRequest,
  loginRequest: vi.fn(),
  logoutRequest: mockLogoutRequest,
  registerRequest: vi.fn()
}));

vi.mock('../services/notificationService', () => ({
  getNotifications: mockGetNotifications
}));

function AuthState() {
  const { user, isAuthenticated } = useAuth();
  return <output>{isAuthenticated ? `signed-in:${user.name}` : 'signed-out'}</output>;
}

function renderAuthHeader() {
  return render(
    <ToastProvider>
      <AuthProvider>
        <AuthState />
        <Header />
      </AuthProvider>
    </ToastProvider>
  );
}

describe('logout flow', () => {
  beforeEach(() => {
    mockGetMeRequest.mockReset().mockResolvedValue({
      _id: 'user-1',
      name: 'Test User',
      role: 'member'
    });
    mockLogoutRequest.mockReset().mockResolvedValue(undefined);
    mockGetNotifications.mockReset().mockResolvedValue({ items: [], unreadCount: 0 });
  });

  it('clears local auth state and shows success when the API confirms logout', async () => {
    renderAuthHeader();
    await screen.findByText('signed-in:Test User');

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }));

    expect(await screen.findByText('signed-out')).toBeInTheDocument();
    expect(await screen.findByText('Signed out successfully')).toBeInTheDocument();
  });

  it('clears local auth state and reports unconfirmed logout when the API fails', async () => {
    mockLogoutRequest.mockRejectedValue(new Error('Network unavailable'));
    renderAuthHeader();
    await screen.findByText('signed-in:Test User');

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }));

    expect(await screen.findByText('signed-out')).toBeInTheDocument();
    expect(
      await screen.findByText('Signed out locally, but the server could not confirm logout.')
    ).toBeInTheDocument();
    expect(screen.queryByText('Signed out successfully')).not.toBeInTheDocument();
  });
});
