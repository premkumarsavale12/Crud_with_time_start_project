
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AddUser from './components/AddUser';
import EditUser from './components/EditUser';
import UserList from './components/UserList';
import ViewUser from './components/ViewUser';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/add" />} />
        <Route path="/add" element={<AddUser />} />
        <Route path="/edit/:id" element={<EditUser />} />
        <Route path="/list" element={<UserList />} />
        <Route path="/view/:id" element={<ViewUser />} />
      </Routes>
    </Router>
  );
}

export default App;
