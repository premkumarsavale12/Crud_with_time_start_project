
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import '../Crud.css'; 


const API_URL = 'http://localhost:3001/users';

const ViewUser = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
     debugger
    axios.get(`${API_URL}/${id}`).then(res => {
      setUser(res.data);
    });
  }, [id]);

  if (!user) return <p>Loading...</p>; 

  return (
    <div className="container" style={{textAlign:"center"}}>
      <h2>View User</h2>
      <img src={user.profile} alt={user.name} height="100" />
      <p><strong>Name:</strong> {user.name}</p>
      <p><strong>Email:</strong> {user.email}</p> 
      <button onClick={() => navigate('/list')}>Back to List</button>
    </div>
  );
};

export default ViewUser;  

