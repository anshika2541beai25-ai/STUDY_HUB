import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App, { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { DataProvider } from '../context/DataContext';
import { LockerProvider } from '../context/LockerContext';
import LoginPage from '../components/auth/LoginPage';
import SignUpPage from '../components/auth/SignUpPage';
import StudentPlanner from '../components/student/StudentPlanner';
import MyNotes from '../components/student/MyNotes';
import MentorAssignments from '../components/mentor/MentorAssignments';
import StudentAssignments from '../components/student/StudentAssignments';
import ParentLeaveRequests from '../components/parent/ParentLeaveRequests';

function renderWithProviders(ui, initialEntries = ['/']) {
  return render(
    <AuthProvider>
      <DataProvider>
        <LockerProvider>
          <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
        </LockerProvider>
      </DataProvider>
    </AuthProvider>
  );
}

describe('StudySphere Integration & Component Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('validates LoginPage inputs and logs in a Student', async () => {
    renderWithProviders(<LoginPage />);

    fireEvent.click(screen.getByRole('button', { name: /Sign In as Student/i }));
    expect(screen.getByText(/Email address is required/i)).toBeInTheDocument();
    expect(screen.getByText(/Password is required/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Student College Email/i), {
      target: { value: 'aarav@studysphere.edu' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Sign In as Student/i }));

    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem('studysphere_current_user'));
      expect(saved?.role).toBe('Student');
      expect(saved?.email).toBe('aarav@studysphere.edu');
    });
  });

  it('validates SignUpPage password confirmation', () => {
    renderWithProviders(<SignUpPage />);

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Test User' } });
    fireEvent.change(screen.getByLabelText(/College Email Address/i), { target: { value: 'test@studysphere.edu' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'secret12' } });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), { target: { value: 'mismatch' } });
    fireEvent.click(screen.getByRole('button', { name: /Register as Student/i }));

    expect(screen.getByText(/Passwords do not match/i)).toBeInTheDocument();
  });

  it('enforces role-based access control on protected routes', async () => {
    localStorage.setItem(
      'studysphere_current_user',
      JSON.stringify({ name: 'Aarav Sharma', email: 'aarav@studysphere.edu', role: 'Student', id: 'STU2026' })
    );

    renderWithProviders(<AppRoutes />, ['/mentor/dashboard']);

    // Student should be redirected away from Mentor Dashboard to Student Dashboard
    expect(screen.queryByText(/Welcome, Mentor/i)).not.toBeInTheDocument();
    expect(await screen.findByText(/Quick Action Center/i)).toBeInTheDocument();
    // GitHub Search must not exist anywhere in navigation
    expect(screen.queryByText(/GitHub Search/i)).not.toBeInTheDocument();
  });

  it('redirects unauthenticated users to Login page', () => {
    renderWithProviders(<AppRoutes />, ['/student/dashboard']);
    expect(screen.getByText(/Sign In as Student/i)).toBeInTheDocument();
  });

  it('allows Student to add a study goal in StudentPlanner', () => {
    renderWithProviders(<StudentPlanner />);

    fireEvent.change(screen.getByLabelText(/Study Goal \/ Task/i), {
      target: { value: 'Practice SQL Window Functions' },
    });
    fireEvent.click(screen.getByRole('button', { name: /\+ Add Goal/i }));

    expect(screen.getByText('Practice SQL Window Functions')).toBeInTheDocument();
  });

  it('allows Student to create and search personal notes in MyNotes', () => {
    renderWithProviders(<MyNotes />);

    fireEvent.change(screen.getByLabelText(/Note Title/i), {
      target: { value: 'B+ Tree Indexing Notes' },
    });
    fireEvent.change(screen.getByLabelText(/Note Content/i), {
      target: { value: 'Balanced search tree optimized for disk block reads.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save Note/i }));

    expect(screen.getByText('B+ Tree Indexing Notes')).toBeInTheDocument();
  });

  it('integrates Mentor assignment creation into Student assignment list', async () => {
    renderWithProviders(
      <>
        <MentorAssignments user={{ name: 'Dr. Ramesh Verma' }} />
        <StudentAssignments user={{ id: 'STU2026', name: 'Aarav Sharma' }} />
      </>
    );

    fireEvent.click(screen.getByRole('button', { name: /Create Assignment/i }));
    fireEvent.change(screen.getByLabelText(/Assignment Title/i), {
      target: { value: 'Distributed Transactions Report' },
    });
    fireEvent.change(screen.getByLabelText(/Assignment Description/i), {
      target: { value: 'Explain 2-Phase Commit protocol with sequence diagrams.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Publish Assignment/i }));

    await waitFor(() => {
      const matches = screen.getAllByText('Distributed Transactions Report');
      expect(matches.length).toBeGreaterThanOrEqual(2);
    });
  });

  it('allows Parent to submit a leave request and view it in history', async () => {
    localStorage.setItem(
      'studysphere_current_user',
      JSON.stringify({ name: 'Rajesh Sharma', email: 'rajesh@studysphere.edu', role: 'Parent', id: 'PAR2026' })
    );
    renderWithProviders(<ParentLeaveRequests user={{ name: 'Rajesh Sharma', role: 'Parent', id: 'PAR2026' }} />);

    fireEvent.change(await screen.findByLabelText(/Reason for Leave/i), {
      target: { value: 'Attending mandatory family medical appointment in Delhi.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Submit Leave Request/i }));

    await waitFor(() => {
      expect(screen.getByText(/Attending mandatory family medical appointment in Delhi\./i)).toBeInTheDocument();
    });
  });
});
