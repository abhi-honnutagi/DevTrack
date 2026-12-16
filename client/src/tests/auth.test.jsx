import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';
import { ToastProvider } from '../context/ToastContext';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';

const mockUseAuth = vi.fn();

vi.mock('../context/AuthContext', () => ({
  useAuth: () => mockUseAuth()
}));

describe('Authentication UI & ProtectedRoute', () => {
  it('renders login form and submits credentials', async () => {
    const loginFn = vi.fn().mockResolvedValue({ _id: '1', name: 'Test' });
    mockUseAuth.mockReturnValue({ isAuthenticated: false, login: loginFn });

    render(
      <MemoryRouter>
        <ToastProvider>
          <LoginPage />
        </ToastProvider>
      </MemoryRouter>
    );

    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/email address/i), 'test@devtrack.io');
    await user.type(screen.getByLabelText(/password/i), 'Password@123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(loginFn).toHaveBeenCalledWith({
      email: 'test@devtrack.io',
      password: 'Password@123'
    });
  });

  it('validates password length on registration form', async () => {
    const registerFn = vi.fn();
    mockUseAuth.mockReturnValue({ isAuthenticated: false, register: registerFn });

    render(
      <MemoryRouter>
        <ToastProvider>
          <RegisterPage />
        </ToastProvider>
      </MemoryRouter>
    );

    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/full name/i), 'Alice');
    await user.type(screen.getByLabelText(/email address/i), 'alice@devtrack.io');
    await user.type(screen.getByLabelText(/password/i), '123456');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(registerFn).toHaveBeenCalledWith({
      name: 'Alice',
      email: 'alice@devtrack.io',
      password: '123456'
    });
  });

  it('redirects unauthenticated users to /login in ProtectedRoute', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, loading: false, user: null });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/login" element={<div>Login Screen</div>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<div>Private Dashboard</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
    expect(screen.queryByText('Private Dashboard')).not.toBeInTheDocument();
  });
});
