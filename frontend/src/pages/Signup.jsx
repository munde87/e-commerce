import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Loader2, ArrowRight, UserPlus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from 'sonner';
import axios from 'axios';

const Signup = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    email: '',
    password: '',
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Optimized submit handler with loading timeout prevention
  const submitHandler = async (e) => {
    e.preventDefault();
    
    // Early validation to prevent unnecessary loading state
    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    // Set loading with minimal delay
    const loadingTimeout = setTimeout(() => {
      setLoading(true);
    }, 150); // Reduced from default

    try {
      const res = await axios.post(
        "http://localhost:8000/api/v1/users/register",
        formData,
        { 
          headers: { "Content-Type": "application/json" },
          timeout: 10000 // 10 second timeout
        }
      );

      clearTimeout(loadingTimeout);
      
      if (res.data.success) {
        toast.success(res.data.message);
        navigate("/verify");
      }
    } catch (error) {
      clearTimeout(loadingTimeout);
      console.log("Error during signup:", error.response?.data || error.message);
      toast.error(error.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md"> {/* Reduced from max-w-lg to max-w-md */}
        <Card className="w-full shadow-lg border border-gray-200 bg-white overflow-hidden">
          {/* Compact Card Header */}
          <CardHeader className="pb-4 pt-6 px-6 text-center space-y-2 bg-gradient-to-r from-gray-900 to-gray-800 text-white">
            <div className="flex justify-center">
              <div className="p-2 bg-white/10 rounded-full">
                <UserPlus className="h-6 w-6" />
              </div>
            </div>
            <CardTitle className="text-xl font-bold tracking-tight">
              Create Account
            </CardTitle>
            <CardDescription className="text-gray-300 text-sm">
              Sign up to get started
            </CardDescription>
          </CardHeader>

          {/* Compact Card Content */}
          <CardContent className="px-5 py-6">
            <form className="space-y-5" onSubmit={submitHandler}>
              {/* Compact Name Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="text-xs font-medium text-gray-700">
                    First Name *
                  </Label>
                  <Input
                    id="firstName"
                    name="firstname"
                    type="text"
                    placeholder="Enter your first name"
                    value={formData.firstname}
                    onChange={handleChange}
                    required
                    className="h-10 px-3 text-sm border-gray-300 bg-white focus:border-gray-900 focus:ring-gray-900/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName" className="text-xs font-medium text-gray-700">
                    Last Name *
                  </Label>
                  <Input
                    id="lastName"
                    name="lastname"
                    type="text"
                    placeholder="Enter your last name"
                    value={formData.lastname}
                    onChange={handleChange}
                    required
                    className="h-10 px-3 text-sm border-gray-300 bg-white focus:border-gray-900 focus:ring-gray-900/10"
                  />
                </div>
              </div>

              {/* Compact Email Field */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-medium text-gray-700">
                  Email Address *
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="example@gmail.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="h-10 px-3 text-sm border-gray-300 bg-white focus:border-gray-900 focus:ring-gray-900/10"
                />
              </div>

              {/* Compact Password Field */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="password" className="text-xs font-medium text-gray-700">
                    Password *
                  </Label>
                  <span className="text-xs text-gray-500">Min 6 chars</span>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="h-10 px-3 pr-10 text-sm border-gray-300 bg-white focus:border-gray-900 focus:ring-gray-900/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-gray-500 hover:text-gray-700"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Compact Submit Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-10 text-sm font-semibold bg-gray-900 hover:bg-gray-800 text-white"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating...
                  </span>
                ) : (
                  "Create Account"
                )}
              </Button>

              {/* Compact Terms Text */}
              <p className="text-xs text-gray-500 text-center px-2">
                By signing up, you agree to our{' '}
                <a href="#" className="text-gray-700 hover:text-gray-900 font-medium underline underline-offset-1">
                  Terms
                </a>{' '}
                and{' '}
                <a href="#" className="text-gray-700 hover:text-gray-900 font-medium underline underline-offset-1">
                  Privacy
                </a>
              </p>
            </form>
          </CardContent>

          {/* Compact Card Footer */}
          <CardFooter className="px-5 py-4 border-t border-gray-100">
            <div className="w-full text-center">
              <p className="text-sm text-gray-600">
                Have an account?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-gray-900 hover:text-gray-700 inline-flex items-center gap-1"
                >
                  Sign In
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </p>
            </div>
          </CardFooter>
        </Card>

        {/* Mobile Help Text - Even Smaller */}
        <div className="mt-4 text-center sm:hidden">
          <p className="text-xs text-gray-500">
            Need help?{' '}
            <a href="#" className="font-medium text-gray-700 hover:text-gray-900">
              Contact Support
            </a>
          </p>
        </div>
      </div>

      {/* Minimal Background */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-gray-200/20 to-transparent rounded-full blur-2xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-gray-300/10 to-transparent rounded-full blur-2xl" />
      </div>
    </div>
  );
};

export default Signup;