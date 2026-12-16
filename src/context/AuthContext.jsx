import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const AuthContext = createContext(null);

const STORAGE_KEY = 'studysphere_users';
const CURRENT_USER_KEY = 'studysphere_current_user';
const STUDENTS_DIRECTORY_KEY = 'studysphere_students_directory';
const PARENT_LINKS_KEY = 'studysphere_parent_student_links';

// Seeded Student records (Single Source of Truth for Students in Demo Mode)
const DEFAULT_STUDENTS_DIRECTORY = [
  {
    userId: 'user-stu-2026',
    studentId: 'STU2026',
    fullName: 'Aarav Sharma',
    email: 'aarav@studysphere.edu',
    roll: '22CS101',
    department: 'Computer Science & Engineering',
    semester: 'Semester 6',
    section: 'CSE-A',
    program: 'Bachelor of Technology (B.Tech)',
  },
  {
    userId: 'user-stu-2027',
    studentId: 'STU2027',
    fullName: 'Priya Patel',
    email: 'priya@studysphere.edu',
    roll: '22CS102',
    department: 'Computer Science & Engineering',
    semester: 'Semester 6',
    section: 'CSE-A',
    program: 'Bachelor of Technology (B.Tech)',
  },
  {
    userId: 'user-stu-2028',
    studentId: 'STU2028',
    fullName: 'Rohan Gupta',
    email: 'rohan@studysphere.edu',
    roll: '22CS103',
    department: 'Information Technology',
    semester: 'Semester 4',
    section: 'IT-B',
    program: 'Bachelor of Technology (B.Tech)',
  },
];

// Default Parent-Student link (Parent PAR2026 -> Student STU2026)
const DEFAULT_PARENT_LINKS = [
  {
    id: 'link-default-1',
    parentUserId: 'PAR2026',
    studentUserId: 'user-stu-2026',
    studentId: 'STU2026',
    createdAt: '2026-08-01T10:00:00Z',
  },
];

// Default seeded accounts for local demo mode (no duplicate student fields stored on Parent)
const DEFAULT_INITIAL_USERS = [
  {
    name: 'Aarav Sharma',
    email: 'aarav@studysphere.edu',
    password: 'password123',
    role: 'Student',
    id: 'STU2026',
    studentId: 'STU2026',
    roll: '22CS101',
    department: 'Computer Science & Engineering',
    semester: 'Semester 6',
    class: 'B.Tech CSE - Semester 6',
  },
  {
    name: 'Dr. Ramesh Verma',
    email: 'ramesh@studysphere.edu',
    password: 'password123',
    role: 'Mentor',
    id: 'MTR2026',
    department: 'Computer Science & Engineering',
  },
  {
    name: 'Rajesh Sharma',
    email: 'rajesh@studysphere.edu',
    password: 'password123',
    role: 'Parent',
    id: 'PAR2026',
  },
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) || fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getStoredUsers() {
  const parsed = readJson(STORAGE_KEY, DEFAULT_INITIAL_USERS);
  return parsed.map((u) => (u.role === 'Teacher' ? { ...u, role: 'Mentor' } : u));
}

function getStudentsDirectory() {
  return readJson(STUDENTS_DIRECTORY_KEY, DEFAULT_STUDENTS_DIRECTORY);
}

function getParentLinks() {
  return readJson(PARENT_LINKS_KEY, DEFAULT_PARENT_LINKS);
}

function normalizeRole(role) {
  if (role === 'Teacher' || role === 'Faculty') return 'Mentor';
  return role;
}

function normalizeStudentId(id) {
  return String(id || '').trim().toUpperCase();
}

/**
 * AuthProvider
 * -------------------------------------------------------------
 * Manages authentication, Student ID registration, Parent-Student
 * linking, role-based access, and profile/password updates.
 */
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    if (isSupabaseConfigured) return null;
    try {
      const saved = localStorage.getItem(CURRENT_USER_KEY);
      if (saved) {
        const u = JSON.parse(saved);
        u.role = normalizeRole(u.role);
        return u;
      }
      return null;
    } catch {
      return null;
    }
  });

  const [userRole, setUserRole] = useState(() => currentUser?.role || null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [linkedStudent, setLinkedStudent] = useState(null);
  const [studentsDirectory, setStudentsDirectory] = useState(() => getStudentsDirectory());

  // Resolve the linked child for the currently signed-in Parent
  const refreshLinkedStudent = useCallback(async (userObj = currentUser) => {
    if (!userObj || normalizeRole(userObj.role) !== 'Parent') {
      setLinkedStudent(null);
      return null;
    }

    if (isSupabaseConfigured && supabase && userObj.uid) {
      try {
        const { data: linkRow } = await supabase
          .from('parent_student_links')
          .select('student_id, student_user_id, students(id, user_id, student_id, full_name, email, department, semester, roll_number, section, program)')
          .eq('parent_user_id', userObj.uid)
          .maybeSingle();

        if (linkRow?.students) {
          const st = linkRow.students;
          const resolved = {
            recordId: st.id,
            userId: st.user_id,
            studentId: st.student_id,
            fullName: st.full_name,
            email: st.email,
            department: st.department,
            semester: st.semester,
            roll: st.roll_number || st.student_id,
            section: st.section || 'CSE-A',
            program: st.program || 'B.Tech',
          };
          setLinkedStudent(resolved);
          return resolved;
        }
        setLinkedStudent(null);
        return null;
      } catch (err) {
        console.warn('Could not load linked student from Supabase:', err.message);
        setLinkedStudent(null);
        return null;
      }
    }

    // Local Demo Mode: resolve via parent_student_links -> studentsDirectory
    const links = getParentLinks();
    const dir = getStudentsDirectory();
    setStudentsDirectory(dir);
    const link = links.find((l) => l.parentUserId === userObj.id);
    if (!link) {
      setLinkedStudent(null);
      return null;
    }
    const foundStudent = dir.find(
      (s) => normalizeStudentId(s.studentId) === normalizeStudentId(link.studentId)
    );
    setLinkedStudent(foundStudent || null);
    return foundStudent || null;
  }, [currentUser]);

  // Keep linkedStudent in sync whenever currentUser changes
  useEffect(() => {
    if (currentUser && normalizeRole(currentUser.role) === 'Parent') {
      refreshLinkedStudent(currentUser);
    } else {
      setLinkedStudent(null);
    }
  }, [currentUser, refreshLinkedStudent]);

  // Restore Supabase session on initial mount
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    let isMounted = true;

    async function loadRoleExtras(authUserId, role) {
      if (role === 'Student') {
        const { data: stRow } = await supabase
          .from('students')
          .select('*')
          .eq('user_id', authUserId)
          .maybeSingle();
        if (stRow) {
          return {
            studentRecordId: stRow.id,
            studentId: stRow.student_id,
            department: stRow.department,
            semester: stRow.semester,
            roll: stRow.roll_number || stRow.student_id,
            section: stRow.section || 'CSE-A',
            program: stRow.program || 'B.Tech CSE',
            class: `${stRow.department} - ${stRow.semester}`,
          };
        }
      } else if (role === 'Mentor') {
        let { data: mRow } = await supabase
          .from('mentors')
          .select('*')
          .eq('user_id', authUserId)
          .maybeSingle();
        if (!mRow) {
          const { data: inserted } = await supabase
            .from('mentors')
            .insert({
              user_id: authUserId,
              employee_code: `MTR-${authUserId.slice(0, 6).toUpperCase()}`,
            })
            .select()
            .maybeSingle();
          mRow = inserted;
        }
        if (mRow) {
          return {
            mentorRecordId: mRow.id,
            employeeCode: mRow.employee_code,
            designation: mRow.designation,
            department: mRow.department,
            cabin: mRow.cabin,
            officeHours: mRow.office_hours,
            specialization: mRow.specialization,
          };
        }
      } else if (role === 'Parent') {
        let { data: pRow } = await supabase
          .from('parents')
          .select('*')
          .eq('user_id', authUserId)
          .maybeSingle();
        if (!pRow) {
          const { data: inserted } = await supabase
            .from('parents')
            .insert({ user_id: authUserId })
            .select()
            .maybeSingle();
          pRow = inserted;
        }
        if (pRow) {
          return {
            parentRecordId: pRow.id,
            occupation: pRow.occupation,
            emergencyContact: pRow.emergency_contact,
            address: pRow.address,
          };
        }
      }
      return {};
    }

    async function hydrateSupabaseUser(authUser) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

      const meta = authUser.user_metadata || {};
      const role = normalizeRole(profile?.role || meta.role || 'Student');
      const roleExtras = await loadRoleExtras(authUser.id, role);

      const userObj = {
        id: roleExtras.studentId || roleExtras.employeeCode || profile?.code_id || authUser.id,
        uid: authUser.id,
        name: profile?.full_name || meta.full_name || authUser.email,
        email: profile?.email || authUser.email,
        role,
        avatar: profile?.avatar_url || null,
        department: role === 'Mentor' ? roleExtras.department || 'Computer Science & Engineering' : roleExtras.department,
        ...roleExtras,
      };
      if (isMounted) {
        setCurrentUser(userObj);
        setUserRole(role);
      }
    }

    async function loadSupabaseSession() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user && isMounted) {
          await hydrateSupabaseUser(session.user);
        }
      } catch (err) {
        console.error('Error restoring session:', err);
      } finally {
        if (isMounted) setAuthLoading(false);
      }
    }

    loadSupabaseSession();

    const { data: listener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT' || !session?.user) {
        if (isMounted) {
          setCurrentUser(null);
          setUserRole(null);
          setLinkedStudent(null);
        }
      } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        await hydrateSupabaseUser(session.user);
      }
    });

    return () => {
      isMounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  // Keep localStorage synced in demo mode
  useEffect(() => {
    if (isSupabaseConfigured) return;
    if (currentUser) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
      setUserRole(currentUser.role);
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
      setUserRole(null);
    }
  }, [currentUser]);

  /**
   * Verify whether a Student ID exists in the database
   */
  const verifyStudentIdExists = async (rawStudentId) => {
    const cleanId = normalizeStudentId(rawStudentId);
    if (!cleanId) return { exists: false, student: null };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.rpc('verify_student_id', { p_student_id: cleanId });
      if (error || !data || data.length === 0) {
        return { exists: false, student: null };
      }
      const row = data[0];
      return {
        exists: true,
        student: {
          recordId: row.student_record_id,
          userId: row.student_user_id,
          studentId: row.student_id,
          fullName: row.full_name,
          department: row.department,
          semester: row.semester,
        },
      };
    }

    const dir = getStudentsDirectory();
    const match = dir.find((s) => normalizeStudentId(s.studentId) === cleanId);
    return { exists: Boolean(match), student: match || null };
  };

  /**
   * Register a new user (Student, Mentor, or Parent)
   * - Students require a unique Student ID, department, and semester.
   * - Parents require a valid Child's Student ID verified against the Students table.
   */
  const register = async ({ name, email, password, role, studentId, department, semester, childStudentId }) => {
    const normalizedRole = normalizeRole(role);
    const cleanStudentId = normalizeStudentId(studentId);
    const cleanChildId = normalizeStudentId(childStudentId);

    // 1. Validate Role-Specific Student ID Rules before creating account
    if (normalizedRole === 'Student') {
      if (!cleanStudentId || cleanStudentId.length < 4) {
        return { ok: false, message: 'Student ID must be at least 4 characters (e.g. STU3001).' };
      }
      const check = await verifyStudentIdExists(cleanStudentId);
      if (check.exists) {
        return {
          ok: false,
          message: `Student ID "${cleanStudentId}" is already registered. Please use a unique Student ID.`,
        };
      }
    }

    let verifiedChild = null;
    if (normalizedRole === 'Parent') {
      if (!cleanChildId) {
        return { ok: false, message: "Please enter your Child's Student ID." };
      }
      const check = await verifyStudentIdExists(cleanChildId);
      if (!check.exists) {
        return {
          ok: false,
          message: `Invalid Student ID: No student found with ID "${cleanChildId}". Please check and try again.`,
        };
      }
      verifiedChild = check.student;
    }

    const prefix = normalizedRole === 'Mentor' ? 'MTR' : normalizedRole.toUpperCase().slice(0, 3);
    const codeId =
      normalizedRole === 'Student'
        ? cleanStudentId
        : `${prefix}${Math.floor(1000 + Math.random() * 9000)}`;

    // 2. Supabase Registration Mode
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name,
              role: normalizedRole,
              code_id: codeId,
              student_id: normalizedRole === 'Student' ? cleanStudentId : undefined,
            },
          },
        });
        if (error) return { ok: false, message: error.message };

        if (data?.user) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            full_name: name,
            email,
            role: normalizedRole,
            code_id: codeId,
          });

          if (normalizedRole === 'Student') {
            const { error: stuErr } = await supabase.from('students').insert({
              user_id: data.user.id,
              student_id: cleanStudentId,
              full_name: name,
              email,
              roll_number: cleanStudentId,
              department: department || 'Computer Science & Engineering',
              semester: semester || 'Semester 6',
            });
            if (stuErr) {
              return { ok: false, message: `Could not save student record: ${stuErr.message}` };
            }
          }

          if (normalizedRole === 'Mentor') {
            await supabase.from('mentors').insert({
              user_id: data.user.id,
              employee_code: codeId,
              department: department || 'Computer Science & Engineering',
            });
          }

          if (normalizedRole === 'Parent' && verifiedChild) {
            await supabase.from('parents').upsert({ user_id: data.user.id });
            const { error: linkErr } = await supabase.rpc('link_parent_to_student', {
              p_student_id: cleanChildId,
            });
            if (linkErr) {
              return { ok: false, message: linkErr.message };
            }
          }
        }
        return { ok: true, user: { name, email, role: normalizedRole, id: codeId } };
      } catch (err) {
        return { ok: false, message: err.message || 'Registration failed.' };
      }
    }

    // 3. Local Demo Mode Registration
    const users = getStoredUsers();
    const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return { ok: false, message: 'An account with this email already exists.' };
    }

    const userRecordId = normalizedRole === 'Student' ? `user-stu-${Date.now()}` : codeId;

    const newUser = {
      name,
      email,
      password,
      role: normalizedRole,
      id: codeId,
      studentId: normalizedRole === 'Student' ? cleanStudentId : undefined,
      department:
        normalizedRole === 'Student'
          ? department || 'Computer Science & Engineering'
          : normalizedRole === 'Mentor'
          ? 'Computer Science & Engineering'
          : undefined,
      semester: normalizedRole === 'Student' ? semester || 'Semester 6' : undefined,
      class:
        normalizedRole === 'Student'
          ? `${department || 'B.Tech CSE'} - ${semester || 'Semester 6'}`
          : undefined,
    };

    writeJson(STORAGE_KEY, [...users, newUser]);

    if (normalizedRole === 'Student') {
      const dir = getStudentsDirectory();
      const newStudentEntry = {
        userId: userRecordId,
        studentId: cleanStudentId,
        fullName: name,
        email,
        roll: cleanStudentId,
        department: department || 'Computer Science & Engineering',
        semester: semester || 'Semester 6',
        section: 'CSE-A',
        program: 'Bachelor of Technology (B.Tech)',
      };
      const updatedDir = [...dir, newStudentEntry];
      writeJson(STUDENTS_DIRECTORY_KEY, updatedDir);
      setStudentsDirectory(updatedDir);
    }

    if (normalizedRole === 'Parent' && verifiedChild) {
      const links = getParentLinks();
      const duplicateLink = links.some(
        (l) => l.parentUserId === codeId && normalizeStudentId(l.studentId) === cleanChildId
      );
      if (!duplicateLink) {
        const newLink = {
          id: `link-${Date.now()}`,
          parentUserId: codeId,
          studentUserId: verifiedChild.userId,
          studentId: verifiedChild.studentId,
          createdAt: new Date().toISOString(),
        };
        writeJson(PARENT_LINKS_KEY, [...links, newLink]);
      }
    }

    return { ok: true, user: newUser };
  };

  /**
   * Securely link or re-link the currently logged-in Parent to a valid Student ID.
   * Requires password confirmation when changing an existing link.
   */
  const relinkParentStudent = async ({ newStudentId, currentPassword, requirePassword = true }) => {
    if (!currentUser || normalizeRole(currentUser.role) !== 'Parent') {
      return { ok: false, message: 'Only authenticated Parent accounts can link a student.' };
    }

    const cleanId = normalizeStudentId(newStudentId);
    if (!cleanId) {
      return { ok: false, message: "Please enter a valid Child's Student ID." };
    }

    if (linkedStudent && normalizeStudentId(linkedStudent.studentId) === cleanId) {
      return { ok: false, message: `Your account is already linked to Student ID "${cleanId}".` };
    }

    // Verify Parent's password for security when correcting a link
    if (requirePassword) {
      if (!currentPassword) {
        return { ok: false, message: 'Please enter your current password to confirm this account change.' };
      }
      if (isSupabaseConfigured && supabase) {
        const { error: authErr } = await supabase.auth.signInWithPassword({
          email: currentUser.email,
          password: currentPassword,
        });
        if (authErr) {
          return { ok: false, message: 'Incorrect password. Re-linking cancelled for security.' };
        }
      } else {
        const users = getStoredUsers();
        const me = users.find((u) => u.email.toLowerCase() === currentUser.email.toLowerCase());
        if (!me || me.password !== currentPassword) {
          return { ok: false, message: 'Incorrect password. Re-linking cancelled for security.' };
        }
      }
    }

    // Verify target Student ID exists in DB
    const check = await verifyStudentIdExists(cleanId);
    if (!check.exists || !check.student) {
      return {
        ok: false,
        message: `No student found with Student ID "${cleanId}". Please verify the Student ID.`,
      };
    }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.rpc('link_parent_to_student', { p_student_id: cleanId });
      if (error) return { ok: false, message: error.message };
      await refreshLinkedStudent(currentUser);
      return { ok: true, message: `Successfully linked to ${check.student.fullName} (${check.student.studentId}).` };
    }

    // Demo mode update
    const links = getParentLinks();
    const withoutMine = links.filter((l) => l.parentUserId !== currentUser.id);
    const updatedLinks = [
      ...withoutMine,
      {
        id: `link-${Date.now()}`,
        parentUserId: currentUser.id,
        studentUserId: check.student.userId,
        studentId: check.student.studentId,
        createdAt: new Date().toISOString(),
      },
    ];
    writeJson(PARENT_LINKS_KEY, updatedLinks);
    await refreshLinkedStudent(currentUser);
    return {
      ok: true,
      message: `Successfully linked to ${check.student.fullName} (${check.student.studentId}).`,
    };
  };

  /**
   * Login with email, password, and role check
   */
  const login = async (role, { email, password }) => {
    const targetRole = normalizeRole(role);

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return { ok: false, message: error.message };

        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .maybeSingle();

        const actualRole = normalizeRole(profile?.role || data.user.user_metadata?.role || 'Student');
        if (actualRole !== targetRole) {
          await supabase.auth.signOut();
          return {
            ok: false,
            message: `Access denied: this account is registered as "${actualRole}", not "${targetRole}".`,
          };
        }

        const authUserObj = {
          id: profile?.code_id || data.user.id,
          uid: data.user.id,
          name: profile?.full_name || data.user.user_metadata?.full_name || email,
          email: profile?.email || email,
          role: actualRole,
          avatar: profile?.avatar_url || null,
        };
        setCurrentUser(authUserObj);
        setUserRole(actualRole);
        return { ok: true };
      } catch (err) {
        return { ok: false, message: err.message || 'Login failed.' };
      }
    }

    const users = getStoredUsers();
    const found = users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.password === password &&
        normalizeRole(u.role) === targetRole
    );

    if (!found) {
      return {
        ok: false,
        message: `Invalid email or password for ${targetRole} role. Please try again.`,
      };
    }

    const authenticatedUser = { ...found, role: targetRole };
    setCurrentUser(authenticatedUser);
    setUserRole(targetRole);
    return { ok: true };
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
    setUserRole(null);
    setLinkedStudent(null);
    localStorage.removeItem(CURRENT_USER_KEY);
  };

  const sendPasswordReset = async (email) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) return { ok: false, message: error.message };
      return { ok: true, message: 'Password reset link sent to your email. Please check your inbox.' };
    }

    const users = getStoredUsers();
    const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!exists) {
      return { ok: false, message: 'No registered account found with that email address.' };
    }
    return { ok: true, message: 'Verification complete! You can now set a new password below.' };
  };

  const updateUserPassword = async ({ email, newPassword }) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) return { ok: false, message: error.message };
      return { ok: true, message: 'Password updated successfully!' };
    }

    const targetEmail = email || currentUser?.email;
    if (!targetEmail) {
      return { ok: false, message: 'Account email is required to update password.' };
    }
    const users = getStoredUsers();
    const updated = users.map((u) =>
      u.email.toLowerCase() === targetEmail.toLowerCase() ? { ...u, password: newPassword } : u
    );
    writeJson(STORAGE_KEY, updated);
    if (currentUser && currentUser.email.toLowerCase() === targetEmail.toLowerCase()) {
      setCurrentUser({ ...currentUser, password: newPassword });
    }
    return { ok: true, message: 'Password updated successfully!' };
  };

  const updateProfile = async (updates) => {
    if (!currentUser) return { ok: false, message: 'Not logged in.' };

    if (isSupabaseConfigured && supabase && currentUser.uid) {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: updates.name || currentUser.name,
          email: updates.email || currentUser.email,
          avatar_url: updates.avatar !== undefined ? updates.avatar : currentUser.avatar,
        })
        .eq('id', currentUser.uid);

      if (error) return { ok: false, message: error.message };
    } else {
      const users = getStoredUsers();
      const updatedUsers = users.map((u) =>
        u.email.toLowerCase() === currentUser.email.toLowerCase() ? { ...u, ...updates } : u
      );
      writeJson(STORAGE_KEY, updatedUsers);
    }

    setCurrentUser((prev) => ({ ...prev, ...updates }));
    return { ok: true, message: 'Profile saved successfully!' };
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userRole,
        authLoading,
        isSupabaseConfigured,
        linkedStudent,
        studentsDirectory,
        refreshLinkedStudent,
        verifyStudentIdExists,
        relinkParentStudent,
        login,
        logout,
        register,
        sendPasswordReset,
        updateUserPassword,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
