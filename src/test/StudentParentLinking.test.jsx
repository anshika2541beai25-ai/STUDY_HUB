import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { DataProvider, useData } from '../context/DataContext';
import { LockerProvider } from '../context/LockerContext';
import { AppRoutes } from '../App';
import SignUpPage from '../components/auth/SignUpPage';
import ParentDashboard from '../components/parent/ParentDashboard';
import ParentMarks from '../components/parent/ParentMarks';
import ParentAttendance from '../components/parent/ParentAttendance';
import ParentStudentDossier from '../components/parent/ParentStudentDossier';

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

describe('Student-Parent Account Linking & Synchronization', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('1. registers a student with a unique Student ID and rejects duplicate Student IDs', async () => {
    renderWithProviders(<SignUpPage />);

    // Register new student STU3001
    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Priya Nair' } });
    fireEvent.change(screen.getByLabelText(/College Email Address/i), { target: { value: 'priya.nair@studysphere.edu' } });
    fireEvent.change(screen.getByLabelText(/Unique Student ID/i), { target: { value: 'STU3001' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'password123' } });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: /Register as Student/i }));

    await waitFor(() => {
      expect(screen.getByText(/Account created successfully/i)).toBeInTheDocument();
    });

    // Attempt duplicate Student ID registration
    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Another Student' } });
    fireEvent.change(screen.getByLabelText(/College Email Address/i), { target: { value: 'other@studysphere.edu' } });
    fireEvent.change(screen.getByLabelText(/Unique Student ID/i), { target: { value: 'STU3001' } });
    fireEvent.click(screen.getByRole('button', { name: /Register as Student/i }));

    await waitFor(() => {
      expect(screen.getByText(/already registered/i)).toBeInTheDocument();
    });
  });

  it('2 & 4. validates Child Student ID during Parent registration (accepts valid, rejects invalid)', async () => {
    renderWithProviders(<SignUpPage />);

    fireEvent.click(screen.getByRole('button', { name: /^Parent$/i }));

    // Case 4: Invalid Student ID
    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Meera Nair' } });
    fireEvent.change(screen.getByLabelText(/College Email Address/i), { target: { value: 'meera@studysphere.edu' } });
    fireEvent.change(screen.getByLabelText(/Child's Student ID/i), { target: { value: 'INVALID999' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'password123' } });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: /Register as Parent/i }));

    await waitFor(() => {
      expect(screen.getByText(/No student found with ID "INVALID999"/i)).toBeInTheDocument();
    });

    // Case 2: Valid Student ID (STU2027 - Priya Patel)
    fireEvent.change(screen.getByLabelText(/Child's Student ID/i), { target: { value: 'STU2027' } });
    fireEvent.click(screen.getByRole('button', { name: /Register as Parent/i }));

    await waitFor(() => {
      expect(screen.getByText(/Parent account created and linked to your child/i)).toBeInTheDocument();
    });
  });

  it('3. displays the correct linked child details in Parent Dashboard', async () => {
    localStorage.setItem(
      'studysphere_current_user',
      JSON.stringify({ name: 'Rajesh Sharma', email: 'rajesh@studysphere.edu', role: 'Parent', id: 'PAR2026' })
    );

    renderWithProviders(<ParentDashboard user={{ name: 'Rajesh Sharma', role: 'Parent', id: 'PAR2026' }} />);

    expect((await screen.findAllByText(/Aarav Sharma/i)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/STU2026/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Computer Science & Engineering/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Semester 6/i).length).toBeGreaterThan(0);
  });

  it('5. isolates child data between different parent accounts and handles unlinked parents', async () => {
    // Seed a second parent linked ONLY to STU2027 (Priya Patel)
    localStorage.setItem(
      'studysphere_parent_student_links',
      JSON.stringify([
        { id: 'l1', parentUserId: 'PAR2026', studentId: 'STU2026' },
        { id: 'l2', parentUserId: 'PAR9999', studentId: 'STU2027' },
      ])
    );
    localStorage.setItem(
      'studysphere_current_user',
      JSON.stringify({ name: 'Parent Two', email: 'p2@studysphere.edu', role: 'Parent', id: 'PAR9999' })
    );

    renderWithProviders(<ParentDashboard user={{ name: 'Parent Two', role: 'Parent', id: 'PAR9999' }} />);

    // Second parent sees Priya Patel (STU2027) and does NOT see Aarav Sharma (STU2026)
    expect((await screen.findAllByText(/Priya Patel/i)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/STU2027/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/Aarav Sharma/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/STU2026/i)).not.toBeInTheDocument();
  });

  it('shows clear message when no child is linked to parent account', async () => {
    localStorage.setItem(
      'studysphere_current_user',
      JSON.stringify({ name: 'Unlinked Parent', email: 'unlinked@studysphere.edu', role: 'Parent', id: 'PAR0000' })
    );

    renderWithProviders(<ParentDashboard user={{ name: 'Unlinked Parent', role: 'Parent', id: 'PAR0000' }} />);
    expect(await screen.findByText(/No Child Student Account Linked/i)).toBeInTheDocument();
  });

  it('6 & 7. synchronizes updated marks and attendance to the linked Parent views', async () => {
    localStorage.setItem(
      'studysphere_current_user',
      JSON.stringify({ name: 'Rajesh Sharma', email: 'rajesh@studysphere.edu', role: 'Parent', id: 'PAR2026' })
    );

    function MentorSyncHarness() {
      const { updateStudentMark, markAttendanceRecord } = useData();
      return (
        <div>
          <button
            type="button"
            onClick={() => updateStudentMark({ studentId: 'STU2026', subject: 'Applied Statistics', obtained: 99 })}
          >
            Trigger Marks Update
          </button>
          <button
            type="button"
            onClick={() =>
              markAttendanceRecord({
                studentId: 'STU2026',
                subject: 'Applied Statistics',
                classDate: '2026-12-16',
                status: 'Present',
                facultyName: 'Prof. Sunita Rao',
              })
            }
          >
            Trigger Attendance Update
          </button>
          <ParentMarks />
          <ParentAttendance />
        </div>
      );
    }

    renderWithProviders(<MentorSyncHarness />);

    fireEvent.click(screen.getByRole('button', { name: /Trigger Marks Update/i }));
    await waitFor(() => {
      expect(screen.getAllByText(/99/i).length).toBeGreaterThan(0);
    });

    fireEvent.click(screen.getByRole('button', { name: /Trigger Attendance Update/i }));
    await waitFor(() => {
      expect(screen.getAllByText(/2026-12-16/i).length).toBeGreaterThan(0);
    });
  });

  it('8. prevents Parents from editing marks/attendance or accessing Mentor routes, and allows secure re-linking', async () => {
    localStorage.setItem(
      'studysphere_users',
      JSON.stringify([
        { name: 'Rajesh Sharma', email: 'rajesh@studysphere.edu', password: 'password123', role: 'Parent', id: 'PAR2026' },
      ])
    );
    localStorage.setItem(
      'studysphere_current_user',
      JSON.stringify({ name: 'Rajesh Sharma', email: 'rajesh@studysphere.edu', password: 'password123', role: 'Parent', id: 'PAR2026' })
    );

    // Parent attempting to navigate to Mentor Attendance is redirected back to Parent Dashboard
    renderWithProviders(<AppRoutes />, ['/mentor/attendance']);
    expect(await screen.findByText(/Read-Only Parent View/i)).toBeInTheDocument();
    expect(screen.queryByText(/Mark \/ Update Class Attendance/i)).not.toBeInTheDocument();

    // Parent Student Dossier supports secure password-verified re-linking
    renderWithProviders(<ParentStudentDossier />);
    fireEvent.click(await screen.findByRole('button', { name: /Correct \/ Change Linked Student ID/i }));
    fireEvent.change(screen.getByLabelText(/New Child's Student ID/i), { target: { value: 'STU2027' } });
    fireEvent.change(screen.getByLabelText(/Confirm Parent Password/i), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: /Verify & Update Link/i }));

    await waitFor(() => {
      expect(screen.getByText(/Successfully linked to Priya Patel \(STU2027\)/i)).toBeInTheDocument();
    });
  });
});
