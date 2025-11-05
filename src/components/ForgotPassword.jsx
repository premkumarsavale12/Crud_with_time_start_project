import React, { useState } from 'react';
import { TextField, Button } from '@mui/material';
import Swal from 'sweetalert2';
import { Link, useNavigate } from 'react-router-dom';
import './Form.css';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // Step 1 = verify email, Step 2 = reset password
  const [email, setEmail] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const navigate = useNavigate();

  const handleVerifyEmail = (e) => {
    e.preventDefault();

    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userExists = users.some(user => user.email === email);

    if (userExists) {
      setStep(2); // Go to password reset form
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Email Not Found',
        text: 'Please sign up first.',
      });
    }
  };

  const handleResetPassword = (e) => {
    e.preventDefault();

    if (newPass !== confirmPass) {
      Swal.fire({
        icon: 'error',
        title: 'Passwords Do Not Match',
        text: 'Please re-enter matching passwords.',
      });
      return;
    }

    const users = JSON.parse(localStorage.getItem('users')) || [];

    // Find the user index and update their password
    const updatedUsers = users.map(user => {
      if (user.email === email) {
        return { ...user, password: newPass };
      }
      return user;
    });

    localStorage.setItem('users', JSON.stringify(updatedUsers));

    Swal.fire({
      icon: 'success',
      title: 'Password Reset Successful!',
      text: 'You can now log in with your new password.',
    });

    navigate('/'); // Go to login
  };

  return (
    <div className="form-container">
      <h2>Forgot Password</h2>

      {step === 1 && (
        <form onSubmit={handleVerifyEmail}>
          <TextField
            label="Enter Your Email"
            type="email"
            fullWidth
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>
            Verify Email
          </Button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleResetPassword}>
          <TextField
            label="New Password"
            type="password"
            fullWidth
            margin="normal"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            required
          />
          <TextField
            label="Confirm Password"
            type="password"
            fullWidth
            margin="normal"
            value={confirmPass}
            onChange={(e) => setConfirmPass(e.target.value)}
            required
          />
          <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>
            Reset Password
          </Button>
        </form>
      )}

      <div className="links">
        <Link to="/">Back to Login</Link>
      </div>
    </div>
  );
};

export default ForgotPassword;
