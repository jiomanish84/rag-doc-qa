import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../store/authSlice";
import api from "../api/axios";

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const response = await api.get("/documents");
        setMessage(response.data.message);
      } catch (err) {
        setMessage("Failed to load documents.");
      }
    };

    fetchDocuments();
  }, []);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Welcome, {user?.email}</h2>
        <button onClick={handleLogout}>Log Out</button>
      </div>
      <p>{message}</p>
      <p style={{ marginTop: "16px", color: "#666" }}>
        Document upload and Q&A coming in Phase 2.
      </p>
    </div>
  );
};

export default Dashboard;
