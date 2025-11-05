import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import '../Crud.css';
import { FaEdit, FaEye, FaTrash } from 'react-icons/fa';
import { TextField } from '@mui/material';

const API_URL = 'http://localhost:3001/users';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 5;

  const navigate = useNavigate();


  const [timers, setTimers] = useState({});  

  const [isRunning, setIsRunning] = useState({}); 

  const intervalRefs = useRef({});

  const fetchUsers = async () => { 

    try { 

      const res = await axios.get(API_URL); 

      setUsers(res.data);


      const newTimers = {};
      const newRunning = {};
      res.data.forEach((u) => {
        newTimers[u.id] = { hours: 0, minutes: 0, seconds: 0, centiseconds: 0 };
        newRunning[u.id] = false;
      });
      setTimers(newTimers);
      setIsRunning(newRunning);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUsers(); 
  }, []);
 
 
  useEffect(() => {
  
    Object.entries(isRunning).forEach(([userId, running]) => {

      if (running && !intervalRefs.current[userId]) {

        intervalRefs.current[userId] = setInterval(() => {

          setTimers((prev) => { 

            const updated = { ...prev };  

            const t = { ...updated[userId] };

            t.centiseconds += 1;
            if (t.centiseconds === 100) {
              t.centiseconds = 0;
              t.seconds += 1;
            }
            if (t.seconds === 60) {
              t.seconds = 0;
              t.minutes += 1;
            }
            if (t.minutes === 60) {
              t.minutes = 0;
              t.hours += 1;
            }

            updated[userId] = t; 

            return updated; 
          });
        }, 10);
      } else if (!running && intervalRefs.current[userId]) {
        clearInterval(intervalRefs.current[userId]);
        intervalRefs.current[userId] = null;
      }
    });

    return () => {
      Object.values(intervalRefs.current).forEach(clearInterval);
    };
  }, [isRunning]);

  const handleStart = (userId) => {
    setIsRunning((prev) => ({ ...prev, [userId]: true }));
  };

  const handleStop = (userId) => {
    setIsRunning((prev) => ({ ...prev, [userId]: false }));
  };

  const handleReset = (userId) => {
    setIsRunning((prev) => ({ ...prev, [userId]: false }));
    setTimers((prev) => ({
      ...prev,
      [userId]: { hours: 0, minutes: 0, seconds: 0, centiseconds: 0 },
    }));
  };

  const formatTime = (unit) => (unit < 10 ? `0${unit}` : unit);

  const handleDelete = (id) => {
    Swal.fire({
      title: 'Confirm',
      text: 'Are you sure you want to delete this user?',
      showCancelButton: true,
      confirmButtonText: 'Delete',
    }).then(async (result) => {
      if (result.isConfirmed) {
        await axios.delete(`${API_URL}/${id}`);
        fetchUsers();
        Swal.fire('Deleted!', '', 'success');
      }
    });
  };


  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );


  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  return (
    <div className="container">
      <h2>User List</h2>
      <button onClick={() => navigate('/add')}>Add User</button>

      {/* Search Input */}
      <TextField
        label="Search by name or email"
        variant="outlined"
        size="small"
        value={searchTerm}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          setCurrentPage(1);
        }}
        sx={{ marginY: 2, width: 300, ml: 5 }}
      />

      {currentUsers.length === 0 ? (
        <p>No users found.</p>
      ) : (
        <>
          <div className="user-list" style={{ marginTop: '-8px' }}>
            <table>
              <thead>
                <tr>
                  <th>Profile</th>
                  <th>Name</th>
                  <th>Email</th>
                  {/* <th>Actions</th> */}
                  <th>Times</th>
                  <th>Calculates</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentUsers.map((u) => (
                  <tr key={u.id}>
                    <td>
                      {u.profile ? (
                        <img src={u.profile} alt={u.name} width="80" />
                      ) : (
                        'No Image'
                      )}
                    </td>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    {/* <td>
                      <button onClick={() => navigate(`/edit/${u.id}`)}><FaEdit /></button>
                      <button onClick={() => navigate(`/view/${u.id}`)}><FaEye /></button>
                      <button className="delete-btn" onClick={() => handleDelete(u.id)}><FaTrash /></button>
                    </td> */}
                    <td>
                      <button onClick={() => handleStart(u.id)}>Start</button>
                      <button onClick={() => handleStop(u.id)}>Stop</button>
                      <button onClick={() => handleReset(u.id)}>Reset</button>
                    </td>
                    <td>
                      {timers[u.id] ? (
                        <>
                          {formatTime(timers[u.id].hours)}:
                          {formatTime(timers[u.id].minutes)}:
                          {formatTime(timers[u.id].seconds)}:
                          {formatTime(timers[u.id].centiseconds)}
                        </>
                      ) : (
                           '00:00:00:00'
                      )}
                    </td>

                     <td>
                      <button onClick={() => navigate(`/edit/${u.id}`)}><FaEdit /></button>
                      <button onClick={() => navigate(`/view/${u.id}`)}><FaEye /></button>
                      <button className="delete-btn" onClick={() => handleDelete(u.id)}><FaTrash /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Buttons */}
          <div style={{ marginTop: '20px', textAlign: 'center' }}>
            {Array.from({ length: totalPages }, (_, index) => (
              <button
                key={index + 1}
                onClick={() => handlePageChange(index + 1)}
                style={{
                  margin: '0 5px',
                  padding: '6px 12px',
                  borderRadius: '4px',
                  border: '1px solid #ccc',
                  backgroundColor: currentPage === index + 1 ? '#1976d2' : '#f0f0f0',
                  color: currentPage === index + 1 ? '#fff' : '#000',
                  cursor: 'pointer',
                }}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default UserList;
