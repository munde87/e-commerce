import React from 'react'
import { Button } from './components/ui/button.jsx'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'

import Navbar from "./components/ui/Navbar.jsx";

import Home from './pages/Home.jsx'
import Signup from './pages/Signup.jsx'
import Login from './pages/Login.jsx'
import Verify from './pages/Verify.jsx';

const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <>
        <Navbar />
        <Home />
      </>
    ),
  },
  {
    path: '/signup',
    element: <Signup />,
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/verify', // ✅ fixed spelling
    element: <Verify />,
  },
]);

const App = () => {
  return (
    <>
      <RouterProvider router={router} />
    </>
  )
}

export default App
