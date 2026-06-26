import React from "react";
import { useSelector } from "react-redux";
import AppLayout from "../components/layout/AppLayout";

const Profile = () => {
  const { user } = useSelector((state) => state.auth);

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Profile</h1>
        <p>Manage your account details</p>
      </div>

      <div style={{ maxWidth: 560 }}>
        <div className="card">
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: "var(--accent-light)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 600, color: "var(--accent)" }}>
              {user?.email?.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 600, color: "var(--text-primary)" }}>{user?.email?.split("@")[0]}</div>
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>Free plan</div>
            </div>
          </div>

          <div className="divider" />

          <div className="profile-section" style={{ marginTop: 20 }}>
            <h2>Account</h2>
            {[
              { key: "Email", value: user?.email },
              { key: "Plan", value: "Free" },
              { key: "Storage", value: "0 MB / 5 GB used" },
              { key: "Documents", value: "0 uploaded" },
            ].map(({ key, value }) => (
              <div className="profile-row" key={key}>
                <span className="profile-key">{key}</span>
                <span className="profile-value">{value}</span>
              </div>
            ))}
          </div>

          <div className="divider" />

          <div className="profile-section" style={{ marginTop: 20, marginBottom: 0 }}>
            <h2>Danger zone</h2>
            <button className="btn-secondary" style={{ color: "var(--danger)", borderColor: "#FECACA" }}>
              Delete account
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Profile;
