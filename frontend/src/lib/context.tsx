"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "@/lib/api";

export type Role = "student" | "admin";

interface UserProfile {
  id?: string;
  full_name: string;
  email: string;
  role: Role;
  education_level?: string;
  college_name?: string;
  degree?: string;
  specialization?: string;
  current_year?: string;
  graduation_year?: number;
  career_interests?: string;
  preferred_location?: string;
  skills?: string;
  cgpa?: number;
  bio?: string;
}

interface AppContextType {
  theme: "light" | "dark";
  toggleTheme: () => void;
  user: UserProfile | null;
  role: Role;
  isAuthenticated: boolean;
  login: (userData: any, profileData: any, token: string) => void;
  logout: () => void;
  updateUser: (updatedProfile: Partial<UserProfile>) => void;
  switchRole: (newRole: Role) => Promise<void>;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isAiChatOpen: boolean;
  setIsAiChatOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAiChatOpen, setIsAiChatOpen] = useState(false);

  // Default seed student user
  const [user, setUser] = useState<UserProfile | null>({
    id: "usr-student-001",
    full_name: "Harshith Sharma",
    email: "student@careerpath.ai",
    role: "student",
    education_level: "Undergraduate",
    college_name: "National Institute of Engineering & Technology",
    degree: "B.Tech",
    specialization: "Computer Science & Engineering",
    current_year: "3rd Year (6th Sem)",
    graduation_year: 2026,
    career_interests: "Software Development, Artificial Intelligence, Cloud Computing",
    preferred_location: "Bengaluru, Hyderabad, Pune, Remote",
    skills: "Python, Java, React, SQL, Data Structures & Algorithms, Git, Linux",
    cgpa: 8.55,
    bio: "Aspiring Software Engineer preparing actively for 2026 campus placements.",
  });

  const [role, setRole] = useState<Role>("student");

  // Load theme and user from localStorage on mount
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("careerpath_theme") as "light" | "dark";
      if (savedTheme) {
        setTheme(savedTheme);
        if (savedTheme === "dark") {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      }

      const savedUser = localStorage.getItem("careerpath_user");
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        setRole(parsed.role || "student");
      }
    } catch {
      // fallback
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("careerpath_theme", next);
    if (next === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const login = (userData: any, profileData: any, token: string) => {
    const fullUser: UserProfile = {
      id: userData.id,
      full_name: userData.full_name,
      email: userData.email,
      role: userData.role || "student",
      ...(profileData || {}),
    };
    setUser(fullUser);
    setRole(fullUser.role);
    localStorage.setItem("careerpath_user", JSON.stringify(fullUser));
    localStorage.setItem("careerpath_token", token);
  };

  const logout = () => {
    setUser(null);
    setRole("student");
    localStorage.removeItem("careerpath_user");
    localStorage.removeItem("careerpath_token");
  };

  const updateUser = (updatedProfile: Partial<UserProfile>) => {
    if (!user) return;
    const merged = { ...user, ...updatedProfile };
    setUser(merged);
    localStorage.setItem("careerpath_user", JSON.stringify(merged));
  };

  const switchRole = async (newRole: Role) => {
    setRole(newRole);
    if (user) {
      const updated = { ...user, role: newRole };
      if (newRole === "admin") {
        updated.full_name = "Dr. Rajesh Raman (Admin)";
        updated.email = "admin@careerpath.ai";
      } else {
        updated.full_name = "Harshith Sharma";
        updated.email = "student@careerpath.ai";
      }
      setUser(updated);
      localStorage.setItem("careerpath_user", JSON.stringify(updated));
      try {
        await authApi.switchRole(user.email, newRole);
      } catch {
        // local state already switched
      }
    }
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        user,
        role,
        isAuthenticated: !!user,
        login,
        logout,
        updateUser,
        switchRole,
        searchQuery,
        setSearchQuery,
        isSearchOpen,
        setIsSearchOpen,
        isAiChatOpen,
        setIsAiChatOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
