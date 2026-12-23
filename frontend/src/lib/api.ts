// CareerPath AI Client API Library

const getBaseUrl = () => {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  if (typeof window !== "undefined") {
    return "/api/v1";
  }
  return "http://127.0.0.1:8000/api/v1";
};

const API_BASE = getBaseUrl();

async function fetchJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const defaultHeaders = {
    "Content-Type": "application/json",
  };

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });

  if (!response.ok) {
    let errorMsg = `HTTP Error ${response.status}`;
    try {
      const errorData = await response.json();
      errorMsg = errorData.detail || errorData.message || errorMsg;
    } catch {
      // ignore
    }
    throw new Error(errorMsg);
  }

  return response.json();
}

// 1. Auth API
export const authApi = {
  login: (data: { email: string; password: string }) =>
    fetchJson<{ success: boolean; token: string; user: any; profile: any }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  register: (data: any) =>
    fetchJson<{ success: boolean; user: any; profile: any; token: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getMe: (email: string = "student@careerpath.ai") =>
    fetchJson<{ user: any; profile: any }>(`/auth/me?email=${encodeURIComponent(email)}`),
  updateProfile: (data: any, email: string = "student@careerpath.ai") =>
    fetchJson<{ success: boolean; message: string; profile: any }>(`/auth/profile?email=${encodeURIComponent(email)}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  switchRole: (email: string, role: string) =>
    fetchJson<{ success: boolean; new_role: string; message: string }>("/auth/switch-role", {
      method: "POST",
      body: JSON.stringify({ email, role }),
    }),
  forgotPassword: (email: string) =>
    fetchJson<{ success: boolean; message: string }>(`/auth/forgot-password?email=${encodeURIComponent(email)}`, {
      method: "POST",
    }),
};

// 2. Career Guidance API
export const careersApi = {
  getAll: (category?: string) =>
    fetchJson<any[]>(category ? `/careers?category=${encodeURIComponent(category)}` : "/careers"),
  getBySlug: (slug: string) => fetchJson<any>(`/careers/${slug}`),
  recommend: (skills: string[], interests: string[], degree?: string) =>
    fetchJson<{ success: boolean; recommendations: any[]; primary_recommendation: any }>("/careers/recommend", {
      method: "POST",
      body: JSON.stringify({ skills, interests, degree }),
    }),
};

// 3. Aptitude Test API
export const aptitudeApi = {
  getTopics: () => fetchJson<any[]>("/aptitude/topics"),
  getQuestions: (params: { category?: string; topic?: string; difficulty?: string; limit?: number }) => {
    const q = new URLSearchParams();
    if (params.category) q.append("category", params.category);
    if (params.topic) q.append("topic", params.topic);
    if (params.difficulty) q.append("difficulty", params.difficulty);
    if (params.limit) q.append("limit", params.limit.toString());
    return fetchJson<any[]>(`/aptitude/questions?${q.toString()}`);
  },
  submitTest: (data: {
    user_email?: string;
    category: string;
    topic?: string;
    difficulty?: string;
    time_taken_seconds: number;
    answers: { question_id: string; selected_option: string }[];
  }) =>
    fetchJson<{
      success: boolean;
      test_result_id: string;
      total_questions: number;
      correct_answers: number;
      wrong_answers: number;
      score_percentage: number;
      time_taken_seconds: number;
      passed: boolean;
      results_detail: any[];
    }>("/aptitude/submit", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getHistory: (email?: string) =>
    fetchJson<any[]>(email ? `/aptitude/history?email=${encodeURIComponent(email)}` : "/aptitude/history"),
  getLeaderboard: () => fetchJson<any[]>("/aptitude/leaderboard"),
  getDailyChallenge: () => fetchJson<any>("/aptitude/daily-challenge"),
  generateAiQuestion: (data: { category: string; topic: string; difficulty?: string }) =>
    fetchJson<{ success: boolean; message: string; question: any }>("/aptitude/generate-ai-question", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// 4. Scholarship Alerts API
export const scholarshipsApi = {
  getAll: (params: { search?: string; education_level?: string; category?: string; state?: string }) => {
    const q = new URLSearchParams();
    if (params.search) q.append("search", params.search);
    if (params.education_level) q.append("education_level", params.education_level);
    if (params.category) q.append("category", params.category);
    if (params.state) q.append("state", params.state);
    return fetchJson<any[]>(`/scholarships?${q.toString()}`);
  },
  getById: (id: string) => fetchJson<any>(`/scholarships/${id}`),
  checkEligibility: (data: {
    scholarship_id: string;
    education_level: string;
    family_income_lakhs: number;
    percentage_or_cgpa: number;
    gender: string;
    state: string;
  }) =>
    fetchJson<{
      scholarship_name: string;
      is_eligible: boolean;
      checks: any[];
      recommendation: string;
    }>("/scholarships/check-eligibility", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  save: (id: string, user_email: string = "student@careerpath.ai") =>
    fetchJson<{ saved: boolean; message: string }>(`/scholarships/${id}/save`, {
      method: "POST",
      body: JSON.stringify({ user_email }),
    }),
};

// 5. Course and Certification Explorer API
export const coursesApi = {
  getAll: (params: {
    search?: string;
    category?: string;
    platform?: string;
    level?: string;
    free_certificate_only?: boolean;
    free_only?: boolean;
  }) => {
    const q = new URLSearchParams();
    if (params.search) q.append("search", params.search);
    if (params.category) q.append("category", params.category);
    if (params.platform) q.append("platform", params.platform);
    if (params.level) q.append("level", params.level);
    if (params.free_certificate_only) q.append("free_certificate_only", "true");
    if (params.free_only) q.append("free_only", "true");
    return fetchJson<any[]>(`/courses?${q.toString()}`);
  },
  getById: (id: string) => fetchJson<any>(`/courses/${id}`),
  save: (id: string, user_email: string = "student@careerpath.ai") =>
    fetchJson<{ saved: boolean; message: string }>(`/courses/${id}/save`, {
      method: "POST",
      body: JSON.stringify({ user_email }),
    }),
};

// 6. Placement & Company Information API
export const companiesApi = {
  getAll: (search?: string) =>
    fetchJson<any[]>(search ? `/companies?search=${encodeURIComponent(search)}` : "/companies"),
  getBySlug: (slug: string) => fetchJson<any>(`/companies/${slug}`),
  save: (slug: string, user_email: string = "student@careerpath.ai") =>
    fetchJson<{ saved: boolean; message: string }>(`/companies/${slug}/save`, {
      method: "POST",
      body: JSON.stringify({ user_email }),
    }),
};

// 7. Internship Finder API
export const internshipsApi = {
  getAll: (params: { search?: string; domain?: string; location_type?: string; is_paid?: boolean }) => {
    const q = new URLSearchParams();
    if (params.search) q.append("search", params.search);
    if (params.domain) q.append("domain", params.domain);
    if (params.location_type) q.append("location_type", params.location_type);
    if (params.is_paid !== undefined) q.append("is_paid", params.is_paid.toString());
    return fetchJson<any[]>(`/internships?${q.toString()}`);
  },
  getById: (id: string) => fetchJson<any>(`/internships/${id}`),
  save: (id: string, user_email: string = "student@careerpath.ai") =>
    fetchJson<{ saved: boolean; message: string }>(`/internships/${id}/save`, {
      method: "POST",
      body: JSON.stringify({ user_email }),
    }),
};

// 8. AI Career Assistant API
export const aiAssistantApi = {
  chat: (message: string, history: { role: string; content: string }[] = [], gemini_api_key?: string) =>
    fetchJson<{
      success: boolean;
      response: string;
      source: string;
      source_links: { title: string; url: string }[];
    }>("/ai-assistant/chat", {
      method: "POST",
      body: JSON.stringify({ message, history, gemini_api_key }),
    }),
};

// 9. Student Dashboard API
export const studentApi = {
  getDashboard: (email: string = "student@careerpath.ai") =>
    fetchJson<any>(`/student/dashboard?email=${encodeURIComponent(email)}`),
  getSavedItems: (email: string = "student@careerpath.ai") =>
    fetchJson<any[]>(`/student/saved?email=${encodeURIComponent(email)}`),
  removeSavedItem: (itemId: string, email: string = "student@careerpath.ai") =>
    fetchJson<{ success: boolean; message: string }>(`/student/saved/${itemId}?email=${encodeURIComponent(email)}`, {
      method: "DELETE",
    }),
  getNotifications: (email: string = "student@careerpath.ai") =>
    fetchJson<any[]>(`/student/notifications?email=${encodeURIComponent(email)}`),
  markNotificationRead: (id: string) =>
    fetchJson<{ success: boolean }>(`/student/notifications/${id}/read`, {
      method: "POST",
    }),
};

// 10. Admin API
export const adminApi = {
  getStats: () => fetchJson<any>("/admin/stats"),
  getUsers: () => fetchJson<any[]>("/admin/users"),
  addScholarship: (data: any) =>
    fetchJson<{ success: boolean; message: string; scholarship: any }>("/admin/scholarships", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  deleteScholarship: (id: string) =>
    fetchJson<{ success: boolean; message: string }>(`/admin/scholarships/${id}`, {
      method: "DELETE",
    }),
  addCourse: (data: any) =>
    fetchJson<{ success: boolean; message: string; course: any }>("/admin/courses", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  deleteCourse: (id: string) =>
    fetchJson<{ success: boolean; message: string }>(`/admin/courses/${id}`, {
      method: "DELETE",
    }),
  addInternship: (data: any) =>
    fetchJson<{ success: boolean; message: string; internship: any }>("/admin/internships", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  deleteInternship: (id: string) =>
    fetchJson<{ success: boolean; message: string }>(`/admin/internships/${id}`, {
      method: "DELETE",
    }),
  addQuestion: (data: any) =>
    fetchJson<{ success: boolean; message: string; question_id: string }>("/admin/aptitude-questions", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  deleteQuestion: (id: string) =>
    fetchJson<{ success: boolean; message: string }>(`/admin/aptitude-questions/${id}`, {
      method: "DELETE",
    }),
  createAnnouncement: (data: any) =>
    fetchJson<{ success: boolean; message: string; announcement: any }>("/admin/announcements", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getAnnouncements: () => fetchJson<any[]>("/admin/announcements"),
};
