import React, { useState } from "react";
import { 
  Compass, 
  ShieldCheck, 
  Lock, 
  Mail, 
  User, 
  Phone, 
  Eye, 
  EyeOff, 
  ShieldAlert,
  Hammer,
  Sparkles,
  Info
} from "lucide-react";

export interface LoggedInUser {
  id: string;
  name: string;
  email: string;
  role: "inspector" | "engineer" | "management";
  phone: string;
  specialty?: string;
  password?: string;
}

interface AuthProps {
  onLoginSuccess: (user: LoggedInUser) => void;
}

const GENERIC_USERS: LoggedInUser[] = [
  {
    id: "U-101",
    name: "Field Inspector",
    email: "inspector@civiceye.gov",
    role: "inspector",
    phone: "+1 (555) 432-8821",
    password: "password"
  },
  {
    id: "U-102",
    name: "Senior Engineer",
    email: "engineer@civiceye.gov",
    role: "engineer",
    phone: "+1 (555) 789-3232",
    specialty: "Structural Bridge Specialist",
    password: "password"
  },
  {
    id: "U-103",
    name: "Infrastructure Manager",
    email: "manager@civiceye.gov",
    role: "management",
    phone: "+1 (555) 901-7788",
    password: "password"
  }
];

export function Auth({ onLoginSuccess }: AuthProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [role, setRole] = useState<"inspector" | "engineer" | "management">("inspector");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form Submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setError("Please fill out all required credentials.");
      return;
    }

    if (isSignUp) {
      if (!name.trim()) {
        setError("Please provide your full legal name for authentication.");
        return;
      }

      if (role === "engineer" && !specialty) {
        setError("Please specify your engineering division/specialty.");
        return;
      }

      // Check if email already exists in localStorage or generic users
      const customUsersStr = localStorage.getItem("civiceye_custom_users") || "[]";
      let isTaken = false;
      try {
        const customUsers: LoggedInUser[] = JSON.parse(customUsersStr);
        isTaken = customUsers.some(u => u.email.toLowerCase() === cleanEmail) || 
                  GENERIC_USERS.some(u => u.email.toLowerCase() === cleanEmail);
      } catch (err) {
        console.error(err);
      }

      if (isTaken) {
        setError("An account with this email address already exists.");
        return;
      }

      // Create dynamic account
      const newUser: LoggedInUser = {
        id: `U-${Math.floor(200 + Math.random() * 800)}`,
        name: name.trim(),
        email: cleanEmail,
        role,
        phone: phone.trim() || "+1 (555) 000-0000",
        specialty: role === "engineer" ? specialty : undefined,
        password: password
      };

      // Save to localStorage
      try {
        const customUsers = JSON.parse(customUsersStr);
        customUsers.push(newUser);
        localStorage.setItem("civiceye_custom_users", JSON.stringify(customUsers));
      } catch (err) {
        console.error(err);
      }

      onLoginSuccess(newUser);

    } else {
      // Sign In logic: Must select role first and matches role, email, password!
      let matchedUser: LoggedInUser | undefined = undefined;

      // First search in custom users
      const customUsersStr = localStorage.getItem("civiceye_custom_users");
      if (customUsersStr) {
        try {
          const customUsers: LoggedInUser[] = JSON.parse(customUsersStr);
          matchedUser = customUsers.find(u => u.email.toLowerCase() === cleanEmail);
        } catch (err) {
          console.error(err);
        }
      }

      // If not found, search in preseeded generic users
      if (!matchedUser) {
        matchedUser = GENERIC_USERS.find(u => u.email.toLowerCase() === cleanEmail);
      }

      if (!matchedUser) {
        setError("No account found matching this email. Please check your spelling or select 'Create Account' below.");
        return;
      }

      // Verify password
      if (matchedUser.password !== password) {
        setError("Incorrect password. Please try again.");
        return;
      }

      // Verify selected role matches registered role
      if (matchedUser.role !== role) {
        const roleLabel = role === "inspector" ? "Inspector" : role === "engineer" ? "Engineer" : "Manager";
        const registeredLabel = matchedUser.role === "inspector" ? "Inspector" : matchedUser.role === "engineer" ? "Engineer" : "Manager";
        setError(`Access Denied: You selected '${roleLabel}', but this email is registered under the '${registeredLabel}' clearance level.`);
        return;
      }

      onLoginSuccess(matchedUser);
    }
  };

  return (
    <div className="min-h-screen bg-polish-bg flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background patterns */}
      <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,#1f293d_1px,transparent_1px),linear-gradient(to_bottom,#1f293d_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-20" />
      
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="p-3.5 bg-gradient-to-tr from-indigo-500 via-emerald-500 to-teal-500 rounded-2xl text-white flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform duration-300 border border-white/10">
            <Compass className="w-8 h-8 text-white animate-spin-slow" />
          </div>
          <h2 className="mt-4 font-display font-bold text-3xl tracking-tight text-slate-100">
            CIVIC<span className="text-emerald-400 font-extrabold">EYE</span>
          </h2>
          <p className="mt-1.5 text-[10px] font-mono text-slate-400 uppercase tracking-widest">
            Structural Risk-Assessment Portal
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-polish-card py-8 px-4 border border-polish-border/60 rounded-3xl shadow-2xl sm:px-10">
          
          {/* Top Form Toggle Tabs */}
          <div className="grid grid-cols-2 bg-slate-950/60 p-1 rounded-xl mb-4 border border-slate-850">
            <button
              type="button"
              onClick={() => { setIsSignUp(false); setError(null); }}
              className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                !isSignUp 
                  ? "bg-[#1f293d] text-white font-extrabold shadow-sm border border-slate-700/50" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Sign In Terminal
            </button>
            <button
              type="button"
              onClick={() => { setIsSignUp(true); setError(null); }}
              className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                isSignUp 
                  ? "bg-[#1f293d] text-white font-extrabold shadow-sm border border-slate-700/50" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Form Error Message */}
          {error && (
            <div className="mb-4 p-3.5 bg-red-950/40 border border-red-500/20 text-xs text-red-300 rounded-xl flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Step 1: Role Selection (Required for BOTH login and registration) */}
            <div className="space-y-2">
              <label className="text-xs font-mono uppercase text-slate-400 tracking-wider block">
                1. Select Security Clearance Role
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setRole("inspector")}
                  className={`py-2.5 px-1 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                    role === "inspector"
                      ? "bg-indigo-950/40 border-indigo-500/50 text-indigo-300 ring-1 ring-indigo-500/30"
                      : "bg-slate-950/30 border-slate-900 text-slate-400 hover:border-slate-800"
                  }`}
                >
                  <User className="w-4 h-4 text-indigo-400" />
                  <span className="text-[10px] font-bold">Inspector</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("engineer")}
                  className={`py-2.5 px-1 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                    role === "engineer"
                      ? "bg-emerald-950/40 border-emerald-500/50 text-emerald-300 ring-1 ring-emerald-500/30"
                      : "bg-slate-950/30 border-slate-900 text-slate-400 hover:border-slate-800"
                  }`}
                >
                  <Hammer className="w-4 h-4 text-emerald-400" />
                  <span className="text-[10px] font-bold">Engineer</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("management")}
                  className={`py-2.5 px-1 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                    role === "management"
                      ? "bg-amber-950/40 border-amber-500/50 text-amber-300 ring-1 ring-amber-500/30"
                      : "bg-slate-950/30 border-slate-900 text-slate-400 hover:border-slate-800"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span className="text-[10px] font-bold">Manager</span>
                </button>
              </div>
            </div>

            {/* Step 2: Credentials & Inputs */}
            <div className="space-y-4 pt-2 border-t border-slate-900">
              <span className="text-xs font-mono uppercase text-slate-400 tracking-wider block mb-1">
                2. Enter Credentials Below
              </span>

              {/* Full Name (Sign Up only) */}
              {isSignUp && (
                <div className="space-y-1">
                  <label className="text-xs font-mono text-slate-400">Legal Full Name</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                      <User size={16} />
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="e.g. John Doe"
                      className="w-full pl-9 pr-3 py-2 text-sm bg-slate-950/40 border border-polish-border/60 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-100 placeholder-slate-600"
                    />
                  </div>
                </div>
              )}

              {/* Email */}
              <div className="space-y-1">
                <label className="text-xs font-mono text-slate-400 font-medium">Official Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                    <Mail size={16} />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="name@civiceye.gov"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-slate-950/40 border border-polish-border/60 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-100 placeholder-slate-600"
                  />
                </div>
              </div>

              {/* Phone (Sign Up only) */}
              {isSignUp && (
                <div className="space-y-1">
                  <label className="text-xs font-mono text-slate-400">Phone for Telephony Alerts</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                      <Phone size={16} />
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="+1 (555) 012-3456"
                      className="w-full pl-9 pr-3 py-2 text-sm bg-slate-950/40 border border-polish-border/60 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-100 placeholder-slate-600"
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 block font-mono">Simulates outbound emergency dialouts</span>
                </div>
              )}

              {/* Engineering Specialty (Sign Up + Engineer only) */}
              {isSignUp && role === "engineer" && (
                <div className="space-y-1">
                  <label className="text-xs font-mono text-slate-400">Engineering Specialty Division</label>
                  <select
                    value={specialty}
                    onChange={e => setSpecialty(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm bg-slate-950/40 border border-polish-border/60 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-200"
                  >
                    <option value="" className="bg-slate-900 text-slate-500">-- Choose Specialty --</option>
                    <option value="Structural Bridge Specialist" className="bg-slate-900 text-slate-200">Structural Bridge Specialist</option>
                    <option value="Concrete Foundations Specialist" className="bg-slate-900 text-slate-200">Concrete Foundations Specialist</option>
                    <option value="Highway Infrastructure Engineer" className="bg-slate-900 text-slate-200">Highway Infrastructure Engineer</option>
                    <option value="Public Safety Integrity Architect" className="bg-slate-900 text-slate-200">Public Safety Integrity Architect</option>
                  </select>
                </div>
              )}

              {/* Password */}
              <div className="space-y-1">
                <label className="text-xs font-mono text-slate-400 font-medium">Security Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                    <Lock size={16} />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-10 py-2 text-sm bg-slate-950/40 border border-polish-border/60 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-100 placeholder-slate-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Action Submit Button */}
            <button
              type="submit"
              className={`w-full py-2.5 px-4 text-xs font-extrabold uppercase tracking-widest rounded-xl transition-all duration-150 shadow-md cursor-pointer border border-white/5 flex items-center justify-center gap-1.5 mt-2 ${
                role === "inspector"
                  ? "bg-indigo-600 hover:bg-indigo-500 text-white"
                  : role === "engineer"
                    ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                    : "bg-amber-500 hover:bg-amber-400 text-slate-950"
              }`}
            >
              <Sparkles size={14} />
              {isSignUp ? "Register Custom Account" : "Authorize Session Key"}
            </button>
          </form>

          {/* Alternative Account Toggles ("else create acc") */}
          <div className="mt-4 text-center">
            {isSignUp ? (
              <p className="text-xs text-slate-400">
                Already registered?{" "}
                <button
                  type="button"
                  onClick={() => { setIsSignUp(false); setError(null); }}
                  className="text-emerald-400 hover:underline font-bold cursor-pointer bg-transparent border-0"
                >
                  Sign In Terminal
                </button>
              </p>
            ) : (
              <p className="text-xs text-slate-400">
                Don't have an account?{" "}
                <button
                  type="button"
                  onClick={() => { setIsSignUp(true); setError(null); }}
                  className="text-emerald-400 hover:underline font-bold cursor-pointer bg-transparent border-0"
                >
                  Create Account
                </button>
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
