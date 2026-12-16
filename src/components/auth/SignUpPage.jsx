import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../common/Icons';


function SignUpPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [role, setRole] = useState('Student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('Computer Science & Engineering');
  const [semester, setSemester] = useState('Semester 6');
  const [childStudentId, setChildStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!name.trim()) {
      errs.name = 'Full Name is required.';
    }
    if (!email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'Please enter a valid email address.';
    }
    if (role === 'Student') {
      if (!studentId.trim()) {
        errs.studentId = 'Unique Student ID is required.';
      } else if (!/^[a-zA-Z0-9-]{4,20}$/.test(studentId.trim())) {
        errs.studentId = 'Student ID must be 4–20 alphanumeric characters (e.g. STU3001).';
      }
    }
    if (role === 'Parent') {
      if (!childStudentId.trim()) {
        errs.childStudentId = "Child's Student ID is required to link your parent account.";
      }
    }
    if (!password) {
      errs.password = 'Password is required.';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }
    if (confirmPassword !== password) {
      errs.confirmPassword = 'Passwords do not match.';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setIsSubmitting(true);

    try {
      const result = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        studentId: studentId.trim().toUpperCase(),
        department,
        semester,
        childStudentId: childStudentId.trim().toUpperCase(),
      });

      if (!result.ok) {
        setServerError(result.message);
      } else {
        setSuccessMessage(
          role === 'Parent'
            ? 'Parent account created and linked to your child! Redirecting to login...'
            : 'Account created successfully! Redirecting to login...'
        );
        setTimeout(() => {
          navigate('/login');
        }, 1500);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <header className="login-header">
          <div className="login-logo" style={{ color: 'var(--primary-medium)', display: 'flex', justifyContent: 'center' }}>
            <BrandLogo size={46} />
          </div>
          <h1 className="login-title">Create Account</h1>
          <p className="login-subtitle">Join StudySphere for College Studies &amp; Mentorship</p>
        </header>

        {/* Role Tabs */}
        <div className="role-tabs">
          {['Student', 'Mentor', 'Parent'].map((r) => (
            <button
              key={r}
              type="button"
              className={`role-tab ${role === r ? 'active' : ''}`}
              onClick={() => {
                setRole(r);
                setErrors({});
                setServerError('');
              }}
            >
              {r}
            </button>
          ))}
        </div>

        {serverError && <div className="error-message">{serverError}</div>}
        {successMessage && <div className="success-message">{successMessage}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-name">
              Full Name {role === 'Mentor' ? '(with Title)' : ''}
            </label>
            <input
              id="reg-name"
              type="text"
              className="form-input"
              placeholder={role === 'Mentor' ? 'e.g. Dr. Ramesh Verma' : 'e.g. Aarav Sharma'}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrors((prev) => ({ ...prev, name: '' }));
              }}
            />
            {errors.name && (
              <div className="error-message" style={{ marginTop: '6px', marginBottom: 0 }}>
                {errors.name}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">
              College Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              className="form-input"
              placeholder={role === 'Mentor' ? 'mentor@studysphere.edu' : 'student@studysphere.edu'}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors((prev) => ({ ...prev, email: '' }));
              }}
            />
            {errors.email && (
              <div className="error-message" style={{ marginTop: '6px', marginBottom: 0 }}>
                {errors.email}
              </div>
            )}
          </div>

          {/* Student Registration Fields */}
          {role === 'Student' && (
            <>
              <div className="form-group">
                <label className="form-label" htmlFor="reg-student-id">
                  Unique Student ID
                </label>
                <input
                  id="reg-student-id"
                  type="text"
                  className="form-input"
                  placeholder="e.g. STU3001"
                  value={studentId}
                  onChange={(e) => {
                    setStudentId(e.target.value);
                    setErrors((prev) => ({ ...prev, studentId: '' }));
                  }}
                />
                {errors.studentId && (
                  <div className="error-message" style={{ marginTop: '6px', marginBottom: 0 }}>
                    {errors.studentId}
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="reg-dept">Department</label>
                  <select
                    id="reg-dept"
                    className="form-select"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  >
                    <option value="Computer Science & Engineering">CSE</option>
                    <option value="Information Technology">IT</option>
                    <option value="Electronics & Communication">ECE</option>
                    <option value="Mechanical Engineering">ME</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="reg-sem">Semester</label>
                  <select
                    id="reg-sem"
                    className="form-select"
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                  >
                    {['Semester 1', 'Semester 2', 'Semester 3', 'Semester 4', 'Semester 5', 'Semester 6', 'Semester 7', 'Semester 8'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {/* Parent Registration Field: Child's Student ID */}
          {role === 'Parent' && (
            <div className="form-group">
              <label className="form-label" htmlFor="reg-child-student-id">
                Child's Student ID
              </label>
              <input
                id="reg-child-student-id"
                type="text"
                className="form-input"
                placeholder="Enter your child's registered Student ID (e.g. STU2026)"
                value={childStudentId}
                onChange={(e) => {
                  setChildStudentId(e.target.value);
                  setErrors((prev) => ({ ...prev, childStudentId: '' }));
                }}
              />
              {errors.childStudentId && (
                <div className="error-message" style={{ marginTop: '6px', marginBottom: 0 }}>
                  {errors.childStudentId}
                </div>
              )}
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="reg-password">
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              className="form-input"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((prev) => ({ ...prev, password: '' }));
              }}
            />
            {errors.password && (
              <div className="error-message" style={{ marginTop: '6px', marginBottom: 0 }}>
                {errors.password}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-confirm-password">
              Confirm Password
            </label>
            <input
              id="reg-confirm-password"
              type="password"
              className="form-input"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setErrors((prev) => ({ ...prev, confirmPassword: '' }));
              }}
            />
            {errors.confirmPassword && (
              <div className="error-message" style={{ marginTop: '6px', marginBottom: 0 }}>
                {errors.confirmPassword}
              </div>
            )}
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '8px' }} disabled={isSubmitting}>
            {isSubmitting ? 'Creating Account...' : `Register as ${role}`}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary-dark)', fontWeight: '600', textDecoration: 'none' }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export default SignUpPage;
