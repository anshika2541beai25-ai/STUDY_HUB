import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const STORAGE_KEY = 'studysphere_users';
const CURRENT_USER_KEY = 'studysphere_current_user';

// Seed default users for convenience if none exist (not displayed on UI)
const DEFAULT_INITIAL_USERS = [
  {
    name: 'Aarav Sharma',
    email: 'aarav@studysphere.edu',
    password: 'password123',
    role: 'Student',
    id: 'STU2026',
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

function getStoredUsers() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_INITIAL_USERS));
      return DEFAULT_INITIAL_USERS;
    }
    const parsed = JSON.parse(data) || [];
    // Convert any legacy "Teacher" role to "Mentor"
    return parsed.map((u) => u.role === 'Teacher' ? { ...u, role: 'Mentor' } : u);
  } catch {
    return DEFAULT_INITIAL_USERS;
  }
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem(CURRENT_USER_KEY);
      if (saved) {
        const u = JSON.parse(saved);
        if (u.role === 'Teacher') u.role = 'Mentor';
        return u;
      }
      return null;
    } catch {
      return null;
    }
  });

  const [userRole, setUserRole] = useState(() => {
    return currentUser?.role || null;
  });

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
      setUserRole(currentUser.role);
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
      setUserRole(null);
    }
  }, [currentUser]);

  /**
   * register — saves a new user to localStorage.
   */
  const register = ({ name, email, password, role }) => {
    const users = getStoredUsers();
    const exists = users.some(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (exists) {
      return { ok: false, message: 'An account with this email already exists.' };
    }

    const normalizedRole = role === 'Teacher' ? 'Mentor' : role;
    const prefix = normalizedRole === 'Mentor' ? 'MTR' : normalizedRole.toUpperCase().slice(0, 3);
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);

    const newUser = {
      name,
      email,
      password,
      role: normalizedRole,
      id: `${prefix}${randomSuffix}`,
      class: normalizedRole === 'Student' ? 'B.Tech CSE - Semester 6' : undefined,
      department: normalizedRole === 'Mentor' ? 'Computer Science & Engineering' : undefined,
    };

    saveUsers([...users, newUser]);
    return { ok: true, user: newUser };
  };

  /**
   * login — checks localStorage for matching email + password + role.
   */
  const login = (role, { email, password }) => {
    const users = getStoredUsers();
    const targetRole = role === 'Teacher' ? 'Mentor' : role;

    const found = users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.password === password &&
        (u.role === targetRole || (targetRole === 'Mentor' && u.role === 'Teacher'))
    );
    if (!found) {
      return { ok: false, message: `Invalid email or password for ${targetRole} role. Please try again.` };
    }

    const authenticatedUser = { ...found, role: targetRole };
    setCurrentUser(authenticatedUser);
    setUserRole(targetRole);
    return { ok: true };
  };

  const logout = () => {
    setCurrentUser(null);
    setUserRole(null);
    localStorage.removeItem(CURRENT_USER_KEY);
  };

  return (
    <AuthContext.Provider value={{ currentUser, userRole, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
