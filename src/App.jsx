import {
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Login from "./pages/Login";

import Register from "./pages/Register";

import Problems from "./pages/Problems";

import ProblemDetails
from "./pages/ProblemDetails";

import Submissions from "./pages/Submissions";

import GenerateProblem from "./pages/GenerateProblem";

import VerifyAccount from "./pages/VerifyAccount";

import Dashboard from "./pages/Dashboard";

function App() {

  return (

    <Routes>

      <Route
        path="/"
        element={<Navigate to="/login" />}
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      <Route
    path="/problems"
    element={<Problems />}
   />

   <Route
    path="/problems/:id"
    element={<ProblemDetails />}
/>
    <Route
    path="/submissions"
    element={<Submissions />}
/>

    <Route
    path="/generate-problem"
    element={<GenerateProblem />}
  />

  <Route
    path="/verify"
    element={<VerifyAccount />}
  />

  <Route
    path="/dashboard"
    element={<Dashboard />}
/>
    </Routes>
  )
}

export default App;