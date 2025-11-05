
import React, { useRef, useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { TextField } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import '../Crud.css';



const API_URL = 'http://localhost:3001/users';

const AddUser = () => {
  const [user, setUser] = useState({ name: '', email: '', profile: '' });
  const [emailError, setEmailError] = useState(false);
  const [emailHelper, setEmailHelper] = useState('');
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser(prev => ({ ...prev, [name]: value }));

    if (name === 'email') {
      if (!value || validateEmail(value)) {
        setEmailError(false);
        setEmailHelper('');
      } else {
        setEmailError(true);
        setEmailHelper('Please enter a valid email');
      }
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUser(prev => ({ ...prev, profile: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user.name || !user.email) {
      Swal.fire('Missing Fields', 'Please fill in all fields', 'warning');
      return;
    }

    if (emailError) {
      Swal.fire('Invalid Email', 'Please correct the email address', 'error');
      return;
    }

    try {
      await axios.post(API_URL, user);
      Swal.fire('Success', `${user.name} added successfully`, 'success');
      navigate('/list');
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'Failed to add user', 'error');
    }
  };

  return (
    <div className="containers">
      <h2>Add User</h2>
      <form onSubmit={handleSubmit} className="crud-form">
        <TextField label="Name" name="name" value={user.name} onChange={handleChange} required />

        <TextField label="Email" name="email" value={user.email} onChange={handleChange} error={emailError} helperText={emailHelper} required />

        <label htmlFor="profile-upload">Upload Profile</label>

        <input type="file" accept="image/*" onChange={handleImageUpload} ref={fileInputRef} />


        {user.profile && (
          <div className="image-preview">
            <img
              src={user.profile}
              alt="Preview"
              style={{
                height: '100px',
                width: '100px',
                objectFit: 'cover',
                borderRadius: '6px',
                border: '1px solid #ccc',
                marginTop: '10px',
              }}
            />
          </div>
        )}


        <button type="submit">Add</button>
      </form>
    </div>
  );
};

export default AddUser;

