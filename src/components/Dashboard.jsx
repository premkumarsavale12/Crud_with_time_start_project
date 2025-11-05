import React, { useEffect, useState } from 'react';
import {
    Box,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Typography,
    IconButton,
    Container,
    TextField,
    Modal,
    MenuItem,
    useMediaQuery,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import LogoutIcon from '@mui/icons-material/Logout';
import Swal from 'sweetalert2';
import { Link, useNavigate } from 'react-router-dom';
import { TablePagination } from '@mui/material';
import { useTheme } from '@mui/material/styles';

const roles = [
    { value: 'Candidate', label: 'Candidate' },
    { value: 'Admin', label: 'Admin' },
    { value: 'User', label: 'User' },
];

const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 400,
    bgcolor: 'background.paper',
    boxShadow: 24,
    p: 4,
    borderRadius: 2,
};

const Dashboard = () => {
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);

    const [modalOpen, setModalOpen] = useState(false);
    const [studyCaseModalOpen, setStudyCaseModalOpen] = useState(false);
    const [viewStudyCaseModalOpen, setViewStudyCaseModalOpen] = useState(false);

    const [newCandidate, setNewCandidate] = useState({
        name: '',
        email: '',
        password: '',
        role: 'Candidate',
        studyCase: null,
    });

    const [selectedUserIndex, setSelectedUserIndex] = useState(null);
    const [studyCaseData, setStudyCaseData] = useState({
        title: '',
        description: '',
        file: null,
    });

    const navigate = useNavigate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    useEffect(() => {
        const storedUsers = JSON.parse(localStorage.getItem('users')) || [];
        setUsers(storedUsers);
    }, []);

    const saveUsersToStorage = (updatedUsers) => {
        setUsers(updatedUsers);
        localStorage.setItem('users', JSON.stringify(updatedUsers));
    };

    const handleDelete = (email) => {
        Swal.fire({
            title: 'Are you sure?',
            text: 'You will not be able to recover this user!',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, delete it!',
        }).then((result) => {
            if (result.isConfirmed) {
                const updatedUsers = users.filter((user) => user.email !== email);
                saveUsersToStorage(updatedUsers);
                Swal.fire('Deleted!', 'User has been deleted.', 'success');
            }
        });
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };


    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleLogout = () => {
        localStorage.removeItem('currentUser');
        navigate('/');
    };

    // Add Candidate modal handlers
    const handleOpenModal = () => {
        setNewCandidate({
            name: '',
            email: '',
            password: '',
            role: 'Candidate',
            studyCase: null,
        });
        setModalOpen(true);
    };
    const handleCloseModal = () => setModalOpen(false);

    const handleChange = (e) => {
        setNewCandidate({ ...newCandidate, [e.target.name]: e.target.value });
    };

    const handleAddCandidate = (e) => {
        e.preventDefault();

        if (
            !newCandidate.name.trim() ||
            !newCandidate.email.trim() ||
            !newCandidate.password.trim()
        ) {
            Swal.fire('Error', 'Please fill in all fields', 'error');
            return;
        }

        if (users.some((user) => user.email === newCandidate.email)) {
            Swal.fire('Error', 'Email already exists', 'error');
            return;
        }

        const updatedUsers = [...users, newCandidate];
        saveUsersToStorage(updatedUsers);
        Swal.fire('Success', 'Candidate added successfully', 'success');
        setModalOpen(false);
    };

    // Study Case Add/Edit Modal handlers
    const handleOpenStudyCaseModal = (index) => {
        setSelectedUserIndex(index);
        const user = users[index];
        setStudyCaseData({
            title: user.studyCase?.title || '',
            description: user.studyCase?.description || '',
            file: null,
        });
        setStudyCaseModalOpen(true);
    };

    const handleCloseStudyCaseModal = () => {
        setStudyCaseModalOpen(false);
        setSelectedUserIndex(null);
        setStudyCaseData({
            title: '',
            description: '',
            file: null,
        });
    };

    const handleStudyCaseChange = (e) => {
        setStudyCaseData({ ...studyCaseData, [e.target.name]: e.target.value });
    };


    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file && file.type === 'application/pdf') {
            const reader = new FileReader();
            reader.onload = () => {
                setStudyCaseData((prev) => ({
                    ...prev,
                    file: {
                        name: file.name,
                        data: reader.result, // Base64
                    },
                }));
            };
            reader.readAsDataURL(file);
        } else {
            Swal.fire('Error', 'Please upload a PDF file.', 'error');
        }
    };

    // const handleFileChange = (e) => {
    //     const file = e.target.files[0];
    //     setStudyCaseData({ ...studyCaseData, file });
    // };

    const handleSaveStudyCase = () => {
        if (selectedUserIndex === null) return;

        // Prepare studyCase object to save
        const studyCaseToSave = {
            title: studyCaseData.title,
            description: studyCaseData.description,
            // Save just filename for demo. In real app, you'd upload file or save as base64
            // file: studyCaseData.file ? studyCaseData.file.name : users[selectedUserIndex].studyCase?.file || null,
            file: studyCaseData.file
                ? { name: studyCaseData.file.name, data: studyCaseData.file.data }
                : users[selectedUserIndex].studyCase?.file || null,


        };

        const updatedUsers = [...users];
        updatedUsers[selectedUserIndex] = {
            ...updatedUsers[selectedUserIndex],
            studyCase: studyCaseToSave,
        };

        saveUsersToStorage(updatedUsers);
        Swal.fire('Success', 'Study case saved successfully', 'success');
        handleCloseStudyCaseModal();
    };

    // View Study Case modal handlers
    const handleOpenViewStudyCaseModal = (index) => {
        setSelectedUserIndex(index);
        setViewStudyCaseModalOpen(true);
    };
    const handleCloseViewStudyCaseModal = () => {
        setSelectedUserIndex(null);
        setViewStudyCaseModalOpen(false);
    };

    // Filter users based on searchTerm (case insensitive)
    const filteredUsers = users.filter(
        (user) =>
            user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Box
                display="flex"
                justifyContent="space-between"
                alignItems={isMobile ? 'flex-start' : 'center'}
                flexDirection={isMobile ? 'column' : 'row'}
                mb={3}
                gap={2}
            >
                <Typography variant="h4" fontWeight="bold">
                    User Management Dashboard
                </Typography>

                <Box display="flex" gap={2} flexWrap="wrap">
                    <Button variant="contained" color="primary" onClick={handleOpenModal}>
                        Add Candidate
                    </Button>

                    <Button
                        variant="contained"
                        color="error"
                        onClick={handleLogout}
                    >
                        Logout
                    </Button>
                </Box>
            </Box>

            {/* Search Field */}
            <Box mb={2}>
                <TextField
                    fullWidth
                    label="Search by name or email"
                    variant="outlined"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Type to search..."
                    size="small"
                />
            </Box>

            <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell><strong>Name</strong></TableCell>
                            <TableCell><strong>Email</strong></TableCell>
                            <TableCell><strong>Role</strong></TableCell>
                            <TableCell align="center"><strong>Study Case</strong></TableCell>
                            <TableCell align="center"><strong>Actions</strong></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredUsers.length > 0 ? (
                            filteredUsers
                                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                .map((user, index) => {

                                    const realIndex = users.findIndex(u => u.email === user.email);
                                    const hasStudyCase = !!user.studyCase?.title;
                                    return (
                                        <TableRow key={realIndex}>
                                            <TableCell>{user.name}</TableCell>
                                            <TableCell>{user.email}</TableCell>
                                            <TableCell>{user.role || 'User'}</TableCell>
                                            <TableCell align="center">
                                                {hasStudyCase ? (
                                                    <Typography variant="body2" noWrap>
                                                        {user.studyCase.title}
                                                    </Typography>
                                                ) : (
                                                    <Typography variant="body2" color="text.secondary">
                                                        No Study Case
                                                    </Typography>
                                                )}
                                            </TableCell>


                                            <TableCell align="center" sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                                                <Button
                                                    variant={hasStudyCase ? 'contained' : 'outlined'}
                                                    size="small"
                                                    onClick={() => handleOpenStudyCaseModal(realIndex)}
                                                >
                                                    {hasStudyCase ? 'Edit Study Case' : 'Add Study Case'}
                                                </Button>

                                                {hasStudyCase && (
                                                    <Button
                                                        variant="contained"
                                                        size="small"
                                                        onClick={() => handleOpenViewStudyCaseModal(realIndex)}
                                                    >
                                                        View Study Case
                                                    </Button>
                                                )}

                                                <IconButton
                                                    color="error"
                                                    onClick={() => handleDelete(user.email)}
                                                >
                                                    <DeleteIcon />
                                                </IconButton>
                                            </TableCell>

                                        </TableRow>
                                    );
                                })
                        ) : (
                            <TableRow>
                                <TableCell colSpan={5} align="center">
                                    No users found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <TablePagination
                component="div"
                count={filteredUsers.length}
                page={page}
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                rowsPerPageOptions={[5, 10, 15, 20]}
            />

            {/* Add Candidate Modal */}
            <Modal open={modalOpen} onClose={handleCloseModal} aria-labelledby="add-candidate-modal">
                <Paper sx={style} component="form" onSubmit={handleAddCandidate}>
                    <Typography id="add-candidate-modal" variant="h6" mb={2} fontWeight="bold">
                        Add Candidate
                    </Typography>

                    <TextField
                        fullWidth
                        label="Name"
                        name="name"
                        value={newCandidate.name}
                        onChange={handleChange}
                        margin="normal"
                        required
                    />
                    <TextField
                        fullWidth
                        label="Email"
                        type="email"
                        name="email"
                        value={newCandidate.email}
                        onChange={handleChange}
                        margin="normal"
                        required
                    />
                    <TextField
                        fullWidth
                        label="Password"
                        type="password"
                        name="password"
                        value={newCandidate.password}
                        onChange={handleChange}
                        margin="normal"
                        required
                    />
                    <TextField
                        select
                        fullWidth
                        label="Role"
                        name="role"
                        value={newCandidate.role}
                        onChange={handleChange}
                        margin="normal"
                    >
                        {roles.map((option) => (
                            <MenuItem key={option.value} value={option.value}>
                                {option.label}
                            </MenuItem>
                        ))}
                    </TextField>

                    <Box mt={3} display="flex" justifyContent="flex-end" gap={1}>
                        <Button onClick={handleCloseModal} color="inherit">
                            Cancel
                        </Button>
                        <Button type="submit" variant="contained" color="primary">
                            Add
                        </Button>
                    </Box>
                </Paper>
            </Modal>

            {/* Add/Edit Study Case Modal */}
            <Modal open={studyCaseModalOpen} onClose={handleCloseStudyCaseModal} aria-labelledby="study-case-modal">
                <Paper sx={style} component="div">
                    <Typography id="study-case-modal" variant="h6" mb={2} fontWeight="bold">
                        Add Study Case
                    </Typography>

                    <TextField
                        fullWidth
                        label="Study Title"
                        name="title"
                        value={studyCaseData.title}
                        onChange={handleStudyCaseChange}
                        margin="normal"
                        required
                    />
                    <TextField
                        fullWidth
                        label="Description"
                        name="description"
                        multiline
                        rows={3}
                        value={studyCaseData.description}
                        onChange={handleStudyCaseChange}
                        margin="normal"
                        required
                    />
                    <Box mt={2}>
                        <Button variant="contained" component="label">
                            Upload File
                            <input type="file" hidden onChange={handleFileChange} />
                        </Button>
                        {studyCaseData.file && (
                            <Typography variant="body2" mt={1}>
                                Selected File: {studyCaseData.file.name}
                            </Typography>
                        )}
                    </Box>

                    <Box mt={3} display="flex" justifyContent="flex-end" gap={1}>
                        <Button onClick={handleCloseStudyCaseModal} color="inherit">
                            Cancel
                        </Button>
                        <Button onClick={handleSaveStudyCase} variant="contained" color="primary">
                            Save
                        </Button>
                    </Box>
                </Paper>
            </Modal>

            {/* View Study Case Modal */}
            <Modal open={viewStudyCaseModalOpen} onClose={handleCloseViewStudyCaseModal} aria-labelledby="view-study-case-modal">
                <Paper sx={{ ...style, width: 800 }} component="div">
                    <Typography id="view-study-case-modal" variant="h6" mb={2} fontWeight="bold">
                        Study Case Details
                    </Typography>
                    {selectedUserIndex !== null && users[selectedUserIndex].studyCase ? (
                        <>
                            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                                {users[selectedUserIndex].studyCase.title}
                            </Typography>
                            <Typography variant="body1" gutterBottom>
                                {users[selectedUserIndex].studyCase.description}
                            </Typography>
                            {users[selectedUserIndex].studyCase.file && (
                                <Typography variant="body2" color="text.secondary">
                                    File:&nbsp;
                                    <Link
                                        href={users[selectedUserIndex].studyCase.file}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        Open File
                                    </Link>
                                </Typography>
                            )}

                        </>
                    ) : (
                        <Typography variant="body2" color="text.secondary">
                            No Study Case Data
                        </Typography>
                    )}

                    <Box mt={3} display="flex" justifyContent="flex-end">
                        <Button onClick={handleCloseViewStudyCaseModal} color="primary">
                            Close
                        </Button>
                    </Box>
                </Paper>
            </Modal>
        </Container>
    );
};

export default Dashboard;
