import { useEffect, useState } from "react";
import axios from "axios";
import {
  Routes,
  Route,
  Link,
  useNavigate,
  Navigate,
} from "react-router-dom";

const API_URL = "http://127.0.0.1:8000";

function getToken() {
  return localStorage.getItem("token");
}

function authHeaders() {
  const token = getToken();

  return {
    Authorization: `Bearer ${token}`,
  };
}

function getErrorMessage(err, fallback = "Something went wrong") {
  const detail = err.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail
      .map((e) => {
        const field = Array.isArray(e.loc) ? e.loc[e.loc.length - 1] : "";
        return field ? `${field}: ${e.msg}` : e.msg;
      })
      .join(", ");
  }

  if (typeof detail === "string") {
    return detail;
  }

  if (typeof detail === "object" && detail !== null) {
    return JSON.stringify(detail);
  }

  return fallback;
}

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <Routes>
      <Route
        path="/"
        element={user ? <Navigate to="/analyze" /> : <LandingPage />}
      />

      <Route path="/login" element={<LoginPage setUser={setUser} />} />

      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/analyze"
        element={
          <ProtectedRoute user={user}>
            <DashboardLayout user={user} logout={logout}>
              <AnalyzerPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/history"
        element={
          <ProtectedRoute user={user}>
            <DashboardLayout user={user} logout={logout}>
              <HistoryPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

function ProtectedRoute({ user, children }) {
  if (!user || !getToken()) {
    return <Navigate to="/login" />;
  }

  return children;
}

function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,#2563eb55,transparent_35%),radial-gradient(circle_at_bottom_right,#9333ea55,transparent_35%)]"></div>

      <nav className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="text-2xl font-black tracking-tight">
          Resume<span className="text-blue-400">IQ</span>
        </div>

        <div className="flex items-center gap-4">
          <Link
            to="/login"
            className="text-slate-300 hover:text-white transition"
          >
            Login
          </Link>

          <Link
            to="/register"
            className="bg-white text-slate-950 px-5 py-2 rounded-full font-semibold hover:bg-blue-100 transition"
          >
            Get Started
          </Link>
        </div>
      </nav>

      <section className="relative z-10 max-w-7xl mx-auto px-6 py-24 grid lg:grid-cols-2 gap-16 items-center">
        <div>
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/10 px-4 py-2 rounded-full text-sm text-blue-200 mb-6">
            AI Powered Resume Analyzer
          </div>

          <h1 className="text-5xl md:text-7xl font-black leading-tight tracking-tight">
            Build a resume that matches the job.
          </h1>

          <p className="text-slate-300 text-lg mt-6 max-w-xl leading-relaxed">
            Upload your resume, paste a job description, and get an ATS score,
            missing skills, stronger bullet points, and personalized improvement
            advice in seconds.
          </p>

          <div className="flex flex-wrap gap-4 mt-8">
            <Link
              to="/register"
              className="bg-blue-500 hover:bg-blue-400 text-white px-7 py-3 rounded-full font-bold transition shadow-lg shadow-blue-500/30"
            >
              Start Analyzing
            </Link>

            <Link
              to="/login"
              className="border border-white/20 px-7 py-3 rounded-full font-bold text-white hover:bg-white/10 transition"
            >
              Login
            </Link>
          </div>
        </div>

        <div className="bg-white/10 border border-white/10 backdrop-blur-xl rounded-3xl p-6 shadow-2xl">
          <div className="bg-slate-900 rounded-2xl p-6 border border-slate-700">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-slate-400 text-sm">ATS Score</p>
                <h2 className="text-5xl font-black text-white">86%</h2>
              </div>

              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-3xl font-black">
                A
              </div>
            </div>

            <div className="space-y-4">
              <PreviewCard
                title="Matching Skills"
                items={["React", "FastAPI", "PostgreSQL"]}
              />
              <PreviewCard
                title="Missing Skills"
                items={["Docker", "Redis", "System Design"]}
              />
              <PreviewCard
                title="Improved Bullet"
                items={[
                  "Built an AI-powered resume analyzer with JWT auth, PostgreSQL history, and structured LLM feedback.",
                ]}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function PreviewCard({ title, items }) {
  return (
    <div className="bg-slate-800/80 rounded-xl p-4">
      <p className="text-blue-300 font-semibold mb-2">{title}</p>
      <ul className="text-slate-300 text-sm space-y-1">
        {items.map((item, index) => (
          <li key={index}>• {item}</li>
        ))}
      </ul>
    </div>
  );
}

function LoginPage({ setUser }) {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async (e) => {
    e.preventDefault();

    if (!form.email.trim()) {
      setError("Email is required");
      return;
    }

    if (!form.password.trim()) {
      setError("Password is required");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await axios.post(`${API_URL}/login`, {
        email: form.email.trim(),
        password: form.password,
      });

      localStorage.setItem("token", res.data.access_token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      setUser(res.data.user);
      navigate("/analyze");
    } catch (err) {
      setError(getErrorMessage(err, "Login failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Login to continue analyzing your resumes."
    >
      <form onSubmit={login} className="space-y-5">
        <Input
          label="Email"
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <Input
          label="Password"
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        {error && <ErrorBox message={error} />}

        <button
          disabled={loading}
          className="w-full bg-blue-500 hover:bg-blue-400 disabled:bg-slate-600 text-white py-3 rounded-xl font-bold transition"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="text-center text-slate-400">
          New here?{" "}
          <Link to="/register" className="text-blue-400 font-semibold">
            Create account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

function RegisterPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const register = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Name is required");
      return;
    }

    if (!form.email.trim()) {
      setError("Email is required");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (new TextEncoder().encode(form.password).length > 72) {
      setError("Password must be 72 bytes or less");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await axios.post(`${API_URL}/register`, {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      navigate("/login");
    } catch (err) {
      setError(getErrorMessage(err, "Registration failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start improving your resume with AI feedback."
    >
      <form onSubmit={register} className="space-y-5">
        <Input
          label="Name"
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <Input
          label="Email"
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <Input
          label="Password"
          type="password"
          minLength={6}
          maxLength={72}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        {error && <ErrorBox message={error} />}

        <button
          disabled={loading}
          className="w-full bg-blue-500 hover:bg-blue-400 disabled:bg-slate-600 text-white py-3 rounded-xl font-bold transition"
        >
          {loading ? "Creating..." : "Create Account"}
        </button>

        <p className="text-center text-slate-400">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-400 font-semibold">
            Login
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

function AuthShell({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#2563eb44,transparent_35%),radial-gradient(circle_at_bottom,#9333ea44,transparent_35%)]"></div>

      <div className="relative z-10 w-full max-w-md bg-white/10 border border-white/10 backdrop-blur-xl rounded-3xl p-8 shadow-2xl">
        <Link to="/" className="inline-block mb-8 text-2xl font-black">
          Resume<span className="text-blue-400">IQ</span>
        </Link>

        <h1 className="text-3xl font-black mb-2">{title}</h1>
        <p className="text-slate-400 mb-8">{subtitle}</p>

        {children}
      </div>
    </div>
  );
}

function DashboardLayout({ user, logout, children }) {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,#1d4ed844,transparent_30%)] pointer-events-none"></div>

      <div className="relative z-10">
        <aside className="fixed left-0 top-0 h-screen w-72 bg-slate-900/80 backdrop-blur-xl border-r border-white/10 p-6 hidden lg:flex flex-col">
          <div className="text-2xl font-black mb-10">
            Resume<span className="text-blue-400">IQ</span>
          </div>

          <nav className="space-y-3">
            <NavItem to="/analyze" label="Analyze Resume" />
            <NavItem to="/history" label="History" />
          </nav>

          <div className="mt-auto bg-white/5 border border-white/10 rounded-2xl p-4">
            <p className="text-sm text-slate-400">Logged in as</p>
            <p className="font-bold mt-1">{user?.name}</p>
            <p className="text-sm text-slate-400 truncate">{user?.email}</p>

            <button
              onClick={logout}
              className="w-full mt-4 bg-red-500/20 text-red-300 hover:bg-red-500/30 py-2 rounded-xl font-semibold transition"
            >
              Logout
            </button>
          </div>
        </aside>

        <header className="lg:hidden p-4 border-b border-white/10 bg-slate-900 flex items-center justify-between">
          <div className="font-black text-xl">
            Resume<span className="text-blue-400">IQ</span>
          </div>

          <button
            onClick={logout}
            className="bg-red-500/20 text-red-300 px-4 py-2 rounded-xl"
          >
            Logout
          </button>
        </header>

        <main className="lg:ml-72 p-4 md:p-8">
          <div className="lg:hidden flex gap-3 mb-6">
            <NavItem to="/analyze" label="Analyze" />
            <NavItem to="/history" label="History" />
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}

function NavItem({ to, label }) {
  return (
    <Link
      to={to}
      className="block px-4 py-3 rounded-xl bg-white/5 hover:bg-blue-500/20 border border-white/10 text-slate-200 font-semibold transition"
    >
      {label}
    </Link>
  );
}

function AnalyzerPage() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const analyze = async () => {
    if (!file) {
      setError("Please upload a resume PDF.");
      return;
    }

    if (!jobDescription.trim()) {
      setError("Please paste a job description.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("job_description", jobDescription);

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const res = await axios.post(`${API_URL}/analyze-resume`, formData, {
        headers: authHeaders(),
      });

      setResult(res.data);
    } catch (err) {
      setError(getErrorMessage(err, "Analysis failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Analyze Resume"
        subtitle="Upload your resume and compare it against a job description."
      />

      <div className="grid xl:grid-cols-2 gap-6">
        <GlassCard>
          <h2 className="text-2xl font-black mb-6">Input Details</h2>

          <div className="space-y-6">
            <div>
              <label className="block text-slate-300 font-semibold mb-2">
                Resume PDF
              </label>

              <label className="block border-2 border-dashed border-slate-600 hover:border-blue-400 transition rounded-2xl p-8 text-center cursor-pointer bg-slate-900/50">
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files[0])}
                />

                <div className="text-5xl mb-3">📄</div>
                <p className="font-bold">
                  {file ? file.name : "Click to upload PDF"}
                </p>
                <p className="text-slate-400 text-sm mt-1">
                  Only PDF resumes are supported
                </p>
              </label>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-2">
                Job Description
              </label>

              <textarea
                rows="14"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here..."
                className="w-full bg-slate-900/70 border border-white/10 rounded-2xl p-4 text-slate-100 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            {error && <ErrorBox message={error} />}

            <button
              onClick={analyze}
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 disabled:from-slate-600 disabled:to-slate-600 py-4 rounded-2xl font-black text-lg shadow-lg shadow-blue-500/20 transition"
            >
              {loading ? "Analyzing Resume..." : "Analyze Resume"}
            </button>
          </div>
        </GlassCard>

        <GlassCard>
          {!result ? <EmptyState /> : <AnalysisResult result={result} />}
        </GlassCard>
      </div>
    </div>
  );
}

function AnalysisResult({ result }) {
  const analysis = result.analysis;
  const score = analysis?.ats_score || 0;

  return (
    <div>
      <h2 className="text-2xl font-black mb-6">Analysis Result</h2>

      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <MetricCard label="ATS Score" value={`${score}/100`} />
        <MetricCard label="Resume Length" value={result.resume_text_length} />
        <MetricCard label="JD Length" value={result.job_description_length} />
      </div>

      <div className="bg-slate-900/70 border border-white/10 rounded-3xl p-6 mb-8">
        <div className="flex items-center justify-between mb-3">
          <p className="font-bold text-slate-300">Overall Match</p>
          <p className="text-2xl font-black">{score}%</p>
        </div>

        <div className="w-full bg-slate-700 rounded-full h-4 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all"
            style={{ width: `${score}%` }}
          ></div>
        </div>
      </div>

      <Section title="Summary" content={analysis?.summary} />

      <ListSection title="Matching Skills" items={analysis?.matching_skills} />
      <ListSection title="Missing Skills" items={analysis?.missing_skills} />
      <ListSection title="Strengths" items={analysis?.strengths} />
      <ListSection title="Weak Areas" items={analysis?.weak_areas} />
      <ListSection
        title="Project Improvement Suggestions"
        items={analysis?.project_improvement_suggestions}
      />
      <ListSection
        title="Improved Resume Bullets"
        items={analysis?.improved_resume_bullets}
      />

      <Section title="Final Advice" content={analysis?.final_advice} />
    </div>
  );
}

function HistoryPage() {
  const [analyses, setAnalyses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await axios.get(`${API_URL}/analyses`, {
        headers: authHeaders(),
      });

      setAnalyses(res.data.analyses || []);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load history"));
    } finally {
      setLoading(false);
    }
  };

  const deleteAnalysis = async (id) => {
    try {
      await axios.delete(`${API_URL}/analyses/${id}`, {
        headers: authHeaders(),
      });

      setSelected(null);
      loadHistory();
    } catch (err) {
      setError(getErrorMessage(err, "Delete failed"));
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  return (
    <div>
      <PageHeader
        title="Analysis History"
        subtitle="View your previously analyzed resumes and scores."
      />

      {error && <ErrorBox message={error} />}

      {loading ? (
        <GlassCard>
          <p className="text-slate-300">Loading history...</p>
        </GlassCard>
      ) : analyses.length === 0 ? (
        <GlassCard>
          <EmptyState text="No history yet. Analyze your first resume." />
        </GlassCard>
      ) : (
        <div className="grid xl:grid-cols-2 gap-6">
          <GlassCard>
            <h2 className="text-2xl font-black mb-6">Previous Analyses</h2>

            <div className="space-y-4">
              {analyses.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelected(item)}
                  className="w-full text-left bg-slate-900/70 hover:bg-slate-800 border border-white/10 rounded-2xl p-5 transition"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-bold text-white">{item.filename}</p>
                      <p className="text-slate-400 text-sm mt-1">
                        {new Date(item.created_at).toLocaleString()}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-3xl font-black text-blue-400">
                        {item.ats_score}
                      </p>
                      <p className="text-xs text-slate-400">ATS Score</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </GlassCard>

          <GlassCard>
            {!selected ? (
              <EmptyState text="Select an analysis to view details." />
            ) : (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-black">{selected.filename}</h2>
                    <p className="text-slate-400">
                      {new Date(selected.created_at).toLocaleString()}
                    </p>
                  </div>

                  <button
                    onClick={() => deleteAnalysis(selected.id)}
                    className="bg-red-500/20 text-red-300 hover:bg-red-500/30 px-4 py-2 rounded-xl font-bold transition"
                  >
                    Delete
                  </button>
                </div>

                <AnalysisOnly analysis={selected.analysis_json} />
              </div>
            )}
          </GlassCard>
        </div>
      )}
    </div>
  );
}

function AnalysisOnly({ analysis }) {
  if (!analysis) {
    return <p className="text-slate-400">No analysis data found.</p>;
  }

  return (
    <div>
      <MetricCard label="ATS Score" value={`${analysis.ats_score}/100`} />

      <div className="mt-6">
        <Section title="Summary" content={analysis.summary} />

        <ListSection title="Matching Skills" items={analysis.matching_skills} />
        <ListSection title="Missing Skills" items={analysis.missing_skills} />
        <ListSection title="Strengths" items={analysis.strengths} />
        <ListSection title="Weak Areas" items={analysis.weak_areas} />
        <ListSection
          title="Project Improvement Suggestions"
          items={analysis.project_improvement_suggestions}
        />
        <ListSection
          title="Improved Resume Bullets"
          items={analysis.improved_resume_bullets}
        />

        <Section title="Final Advice" content={analysis.final_advice} />
      </div>
    </div>
  );
}

function PageHeader({ title, subtitle }) {
  return (
    <div className="mb-8">
      <h1 className="text-4xl font-black tracking-tight">{title}</h1>
      <p className="text-slate-400 mt-2">{subtitle}</p>
    </div>
  );
}

function GlassCard({ children }) {
  return (
    <div className="bg-white/10 border border-white/10 backdrop-blur-xl rounded-3xl p-6 shadow-2xl">
      {children}
    </div>
  );
}

function MetricCard({ label, value }) {
  return (
    <div className="bg-slate-900/70 border border-white/10 rounded-2xl p-5">
      <p className="text-slate-400 text-sm">{label}</p>
      <p className="text-3xl font-black mt-2">{value}</p>
    </div>
  );
}

function Section({ title, content }) {
  if (!content) return null;

  return (
    <div className="mb-6 bg-slate-900/60 border border-white/10 rounded-2xl p-5">
      <h3 className="text-lg font-black text-blue-300 mb-2">{title}</h3>
      <p className="text-slate-300 leading-relaxed">{String(content)}</p>
    </div>
  );
}

function ListSection({ title, items }) {
  if (!items || items.length === 0) return null;

  return (
    <div className="mb-6 bg-slate-900/60 border border-white/10 rounded-2xl p-5">
      <h3 className="text-lg font-black text-blue-300 mb-3">{title}</h3>

      <ul className="space-y-3">
        {items.map((item, index) => (
          <li
            key={index}
            className="flex gap-3 text-slate-300 leading-relaxed"
          >
            <span className="text-blue-400 font-black">•</span>
            <span>
              {typeof item === "object" && item !== null
                ? JSON.stringify(item)
                : item}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function EmptyState({
  text = "Upload your resume and paste a job description to see the AI analysis here.",
}) {
  return (
    <div className="min-h-[420px] flex flex-col items-center justify-center text-center">
      <div className="text-7xl mb-5">✨</div>
      <h2 className="text-2xl font-black mb-2">Ready when you are</h2>
      <p className="text-slate-400 max-w-md">{text}</p>
    </div>
  );
}

function Input({ label, ...props }) {
  return (
    <div>
      <label className="block text-slate-300 font-semibold mb-2">{label}</label>

      <input
        {...props}
        required
        className="w-full bg-slate-900/70 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );
}

function ErrorBox({ message }) {
  let safeMessage = message;

  if (Array.isArray(message)) {
    safeMessage = message.map((e) => e.msg || JSON.stringify(e)).join(", ");
  } else if (typeof message === "object" && message !== null) {
    safeMessage = JSON.stringify(message);
  }

  return (
    <div className="bg-red-500/10 border border-red-500/30 text-red-300 px-4 py-3 rounded-xl">
      {safeMessage}
    </div>
  );
}

export default App;