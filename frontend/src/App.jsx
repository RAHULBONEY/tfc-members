// src/App.jsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Dashboard from "./page/Dashboard";
import Login from "./page/Login";
import PrivateRoute from "./components/PrivateRoutes";
import KbHome from "./page/KbHome";
import LoginPage from "./page/LoginPage";

const App = () => {
  return (
    <Router>
      <Routes>

        {/* <Route path="/" element={<KbHome />} /> */}
        <Route path="/" element={<LoginPage />} />
        {/* <Route path="/login" element={<Login />} /> */}

        <Route
          path="/dashboard/*"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
      </Routes>
    </Router>
  );
};

export default App;
