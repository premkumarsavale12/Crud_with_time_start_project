import React, { useState } from 'react';
import { TextField, Button } from '@mui/material';
import Swal from 'sweetalert2';
import { Link, useNavigate } from 'react-router-dom';
import './Form.css';

const Login = () => {
    const [form, setForm] = useState({ email: '', password: '' });
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();


        const storedUsers = JSON.parse(localStorage.getItem('users')) || [];


        const matchedUser = storedUsers.find(
            user =>
                user.email === form.email &&
                user.password === form.password
        );

        if (matchedUser) {

            localStorage.setItem('currentUser', JSON.stringify(matchedUser));

            Swal.fire({
                icon: 'success',
                title: 'Login Successful!',
                text: `Welcome back, ${matchedUser.name}!`,
            }).then( () =>{
                 navigate('/dashboard'); 
                  
            });
             


        } else {
            Swal.fire({
                icon: 'error',
                title: 'Invalid Credentials',
                text: 'Please check your email or password.',
            });
        }
    };


    return (
        <div className="form-container">
            <h2>Login</h2>
            <form onSubmit={handleSubmit}>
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
                    Login
                </Button>
            </form>
            <div className="links">
                <Link to="/forgot-password">Forgot Password?</Link>
                <span> | </span>
                <Link to="/signup">Sign Up</Link>
            </div>
        </div>
    );
};

export default Login;
