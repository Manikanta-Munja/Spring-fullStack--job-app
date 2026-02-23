import { useState } from 'react'
import Navbar from './components/Navbar'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Jobs from "./pages/Jobs";
import Login from "./pages/Login";
import Register from './pages/Register';
import MyApplications from "./pages/MyApplications";
import AdminDashBoard from "./pages/AdminDashBoard";
import ProtectedRoute from "./components/ProtectedRoute";



import './App.css'

function App() {
  

  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register/>}/>
        <Route path="/my-applications"element={<ProtectedRoute><MyApplications /></ProtectedRoute>}/>
        <Route path="/admin-dashboard"element={<ProtectedRoute><AdminDashBoard /></ProtectedRoute>}/>
</Routes>
    </Router>
  )
}

export default App
