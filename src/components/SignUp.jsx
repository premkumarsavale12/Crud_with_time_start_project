import React, { useState } from 'react';
import { TextField, Button } from '@mui/material';
import Swal from 'sweetalert2';
import { useNavigate, Link } from 'react-router-dom';
import './Form.css';

const SignUp = () => {
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Get current users list from localStorage (or empty array if none)
        const existingUsers = JSON.parse(localStorage.getItem('users')) || [];

        // Check if email already exists
        const userExists = existingUsers.some(user => user.email === form.email);

        if (userExists) {
            Swal.fire({
                icon: 'error',
                title: 'Email Already Registered',
                text: 'Please use another email or log in.',
            });
            return;
        }

        // Add the new user to the array
        const newUser = {
            name: form.name,
            email: form.email,
            password: form.password,
        };

        existingUsers.push(newUser);

        // Save back to localStorage permanently
        localStorage.setItem('users', JSON.stringify(existingUsers));

        Swal.fire({
            icon: 'success',
            title: 'Account Created!',
            text: 'You can now log in.',
        });

        navigate('/'); // go to login page
    };

    // const handleSubmit = (e) => {
    //     e.preventDefault();

    //     // Save user data to localStorage
    //     localStorage.setItem('user', JSON.stringify(form));

    //     Swal.fire({
    //         icon: 'success',
    //         title: 'Account Created!',
    //         text: 'You can now log in.',
    //     });

    //     navigate('/'); // redirect to login
    // };

    return (
        <div className="form-container">
            <h2>Sign Up</h2>
            <form onSubmit={handleSubmit}>
                <TextField
                    label="Full Name"
                    name="name"
                    fullWidth
                    margin="normal"
                    value={form.name}
                    onChange={handleChange}
                    required
                />
                <TextField
                    label="Email"
                    type="email"
                    name="email"
                    fullWidth
                    margin="normal"
                    value={form.email}
                    onChange={handleChange}
                    required
                />
                <TextField
                    label="Password"
                    type="password"
                    name="password"
                    fullWidth
                    margin="normal"
                    value={form.password}
                    onChange={handleChange}
                    required
                />
                <Button variant="contained" type="submit" fullWidth sx={{ mt: 2 }}>
                    Sign Up
                </Button>
            </form>
            <div className="links">
                <Link to="/">Already have an account? Login</Link>
            </div>
        </div>
    );
};

export default SignUp;
