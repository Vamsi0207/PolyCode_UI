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

import AIProblemDetails from "./pages/AIProblemDetails";

import SubmissionDetails from "./pages/SubmissionDetails";

import GenerateProblem from "./pages/GenerateProblem";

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
    path="/ai-problem"
    element={<AIProblemDetails />}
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
    path="/submissions/:id"
    element={<SubmissionDetails />}
/>

    <Route
    path="/generate-problem"
    element={<GenerateProblem />}
  />

  <Route
    path="/dashboard"
    element={<Dashboard />}
/>
    </Routes>
  )
}

export default App;
