
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import './components/Form.css';
import Login from './components/Login';
import SignUp from './components/SignUp';
import ForgotPassword from './components/ForgotPassword';
import './components/Form.css';
import Dashboard from './components/Dashboard';

function AuthApp() {
    return (
        <>

            <>

                <Router>
                    <div className="app-container">
                        <Routes>
                            <Route path='/' element={<Login />} />
                            <Route path='/signup' element={<SignUp />} />
                            <Route path='/forgot-password' element={<ForgotPassword />} />
                             <Route path="/dashboard" element={<Dashboard />} />

                        </Routes>
                    </div>
                </Router>
            </>
        </>
    );
}

export default AuthApp;
