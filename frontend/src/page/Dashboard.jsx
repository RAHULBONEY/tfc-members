import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import MemberShell from "../components/layout/MemberShell";
import { MemberProvider } from "../context/MemberContext";
import { useAuth } from "../context/AuthContext";


import DashboardView from "../views/DashboardView";
import MySessionsView from "../views/MySessionsView";
import PTView from "../views/PTView";
import MembershipView from "../views/MemberShipView";
import ProfileView from "../views/ProfileView";

import SessionsDebug from "../page/SessionDebug";
import PTDebug from "./PTDebug";
import ClassesView from "../views/ClassesView";
import CommunityView from "../views/CommunityView";
import AppointmentsView from "../views/AppointmentsView";
const Dashboard = () => {

  const { user } = useAuth();
  console.log(user)
  return (
    <MemberProvider initialMember={user}>
      <MemberShell>
        <Routes>
          <Route index element={<DashboardView />} />
          <Route path="sessions" element={<MySessionsView />} />
          <Route path="pt" element={<PTView />} />
          <Route path="membership" element={<MembershipView />} />
          <Route path="profile" element={<ProfileView />} />
          <Route path="community" element={<CommunityView />} />
          <Route path="debug-sessions" element={<SessionsDebug />} />
          <Route path="debug-pt" element={<PTDebug />} />
          <Route path="classes" element={<ClassesView />} />
          <Route path="appointments" element={<AppointmentsView />} />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </MemberShell>
    </MemberProvider>
  );
};

export default Dashboard;