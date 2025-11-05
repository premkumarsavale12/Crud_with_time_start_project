import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './Crud.css';
import { TextField } from '@mui/material';
import Swal from 'sweetalert2';

const API_URL = 'http://localhost:3001/users'; // json-server URL

const Crud = () => {
    const [users, setUsers] = useState([]);
    const [user, setUser] = useState({ name: '', email: '', profile: '' });
    const [editId, setEditId] = useState(null);
    const [emailError, setEmailError] = useState(false);
    const [emailHelper, setEmailHelper] = useState('');
    const fileInputRef = useRef(null);

    useEffect(() => {
        fetchUsers();
    }, []);

    // Fetch users from API
    const fetchUsers = async () => {
        try {
            const res = await axios.get(API_URL);
            setUsers(res.data);
        } catch (error) {
            console.error('Failed to fetch users:', error);
            Swal.fire('Error', 'Failed to fetch users', 'error');
        }
    };

    // Email validation
    const validateEmail = (email) => {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    };

    // Handle form inputs
    const handleChange = (e) => {
        const { name, value } = e.target;
        setUser((prev) => ({ ...prev, [name]: value }));

        if (name === 'email') {
            if (value === '' || validateEmail(value)) {
                setEmailError(false);
                setEmailHelper('');
            } else {
                setEmailError(true);
                setEmailHelper('Please enter a valid email address');
            }
        }
    };

    // Handle image upload (convert to local URL)
    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const imageUrl = URL.createObjectURL(file);
            setUser((prev) => ({ ...prev, profile: imageUrl }));
        }
    };

    // Submit form (Add or Update)
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!user.name || !user.email) {
            Swal.fire({
                icon: 'warning',
                title: 'Missing fields',
                text: 'Please enter both name and email',
            });
            return;
        }

        if (emailError) {
            Swal.fire({
                icon: 'error',
                title: 'Invalid Email',
                text: 'Please enter a valid email address',
            });
            return;
        }

        // Check duplicates except the current editing user
        const isDuplicate = users.some(
            (u) =>
                (editId !== u.id) &&
                (u.name.toLowerCase() === user.name.toLowerCase() || u.email.toLowerCase() === user.email.toLowerCase())
        );

        if (isDuplicate) {
            Swal.fire({
                icon: 'error',
                title: 'Duplicate Entry',
                text: 'A user with the same name or email already exists.',
            });
            return;
        }

        try {
            if (editId) {
                // Update user
                await axios.put(`${API_URL}/${editId}`, user);
                Swal.fire({
                    icon: 'success',
                    title: 'User Updated',
                    text: `${user.name} information has been updated.`,
                });
            } else {
                // Add new user
                await axios.post(API_URL, user);
                Swal.fire({
                    icon: 'success',
                    title: 'User Added',
                    text: `${user.name} has been added successfully.`,
                });
            }

            // Reset form and reload users
            setUser({ name: '', email: '', profile: '' });
            setEditId(null);

            if (fileInputRef.current) fileInputRef.current.value = '';

            fetchUsers();
        } catch (error) {
            console.error('Error saving user:', error);
            Swal.fire('Error', 'Something went wrong!', 'error');
        }
    };

    // Load selected user data for editing
    const handleEdit = (id) => {
        const selectedUser = users.find((u) => u.id === id);
        if (selectedUser) {
            setUser(selectedUser);
            setEditId(id);
        }
    };

    // Delete user by id
    const handleDelete = (id) => {
        const selectedUser = users.find((u) => u.id === id);
        if (!selectedUser) return;

        Swal.fire({
            title: `Delete ${selectedUser.name}?`,
            text: "Do you want to delete this user?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, delete it!',
            cancelButtonText: 'Cancel',
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await axios.delete(`${API_URL}/${id}`);
                    Swal.fire({
                        icon: 'success',
                        title: 'Deleted!',
                        text: `${selectedUser.name} has been deleted.`,
                    });
                    if (editId === id) {
                        setUser({ name: '', email: '', profile: '' });
                        setEditId(null);
                    }
                    fetchUsers();
                } catch (error) {
                    console.error('Delete failed:', error);
                    Swal.fire('Error', 'Failed to delete user', 'error');
                }
            }
        });
    };

    return (
        <div className="container">
            <h2>CRUD Operation Using React JS</h2>
            <form className="crud-form" onSubmit={handleSubmit}>
                <TextField
                    label="Enter Name"
                    name="name"
                    placeholder="Enter Name"
                    value={user.name}
                    onChange={handleChange}
                    required
                />
                <TextField
                    label="Email"
                    name="email"
                    placeholder="Enter Email"
                    value={user.email}
                    onChange={handleChange}
                    required
                    error={emailError}
                    helperText={emailHelper}
                />

                <label htmlFor="profile-upload" className="upload-label">
                    Upload Profile
                </label>
                <input
                    id="profile-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    ref={fileInputRef}
                    className="file-input"
                />

                {user.profile && (
                    <div className="image-preview">
                        <img src={user.profile} alt="Preview" height="80" />
                    </div>
                )}

                <button type="submit" className="btn">
                    {editId ? 'Update' : 'Add'}
                </button>
            </form>

            <div className="user-list">
                {users.length === 0 ? (
                    <p>No users added yet.</p>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Id</th>
                                <th>Profile</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u, index) => (
                                <tr key={u.id}>
                                    <td>{index + 1}</td> {/* Sequential numbering */}
                                    <td>
                                        {u.profile ? (
                                            <img src={u.profile} alt={u.name} height="50" />
                                        ) : (
                                            <span>No Image</span>
                                        )}
                                    </td>
                                    <td>{u.name}</td>
                                    <td>{u.email}</td>
                                    <td>
                                        <button className="edit-btn" onClick={() => handleEdit(u.id)}>
                                            Edit
                                        </button>
                                        <button className="delete-btn" onClick={() => handleDelete(u.id)}>
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                    </table>
                )}
            </div>
        </div>
    );
};

export default Crud;
