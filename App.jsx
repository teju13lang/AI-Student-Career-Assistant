
import { useEffect, useState } from "react";
import { checkBackend, getProfile } from "./api.js";
import Profile from "./StudentProfile.jsx";
import CareerRecommendations from "./CareerRecommendations.jsx";
import SkillGapAnalysis from "./SkillGapAnalysis.jsx";
import LearningRoadmap from "./LearningRoadmap.jsx";
import ResumeAnalyzer from "./ResumeAnalyzer.jsx";
import InterviewPreparation from "./InterviewPreparation.jsx";
import AICareerChatbot from "./AICareerChatbot.jsx";
import "./App.css";

const menuItems = [
  { name: "Overview", icon: "🏠" },
  { name: "My Profile", icon: "👤" },
  { name: "Career Recommendations", icon: "🎯" },
  { name: "Skill Gap Analysis", icon: "📊" },
  { name: "Learning Roadmap", icon: "🗺️" },
  { name: "Resume Analyzer", icon: "📄" },
  { name: "Interview Preparation", icon: "🎤" },
  { name: "AI Career Chatbot", icon: "🤖" },
];

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [student, setStudent] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  // Check backend connection
  useEffect(() => {
    async function checkConnection() {
      try {
        const data = await checkBackend();
        setBackendStatus(data?.status || "Disconnected");
      } catch (error) {
        console.error("Backend connection error:", error);
        setBackendStatus("Disconnected");
      }
    }

    checkConnection();
  }, []);

  // Load student profile whenever Overview opens
  useEffect(() => {
    async function loadStudentProfile() {
      try {
        setProfileLoading(true);

        const data = await getProfile();

        setStudent(data?.profile || data?.data?.profile || data);
      } catch (error) {
        console.error("Profile loading error:", error);
        setStudent(null);
      } finally {
        setProfileLoading(false);
      }
    }

    if (activePage === "Overview") {
      loadStudentProfile();
    }
  }, [activePage]);

  // Count technical skills
  const skillsCount = Array.isArray(student?.skills)
    ? student.skills.length
    : typeof student?.skills === "string"
      ? student.skills.split(",").filter(skill => skill.trim()).length
      : 0;

  // Calculate profile completion
  const profileFields = [
    "name",
    "email",
    "college",
    "degree",
    "branch",
    "graduation_year",
    "skills",
    "career_interest",
    "projects",
  ];

  const completedFields = student
    ? profileFields.filter(field =>
        String(student[field] || "").trim().length > 0
      ).length
    : 0;

  const profileProgress = Math.round(
    (completedFields / profileFields.length) * 100
  );

  // Render selected page
  const renderPage = () => {
    switch (activePage) {

      // OVERVIEW DASHBOARD
      case "Overview":
        return (
          <div className="dashboard-content">

            <section className="welcome-banner">
              <div>
                <span className="welcome-label">
                  YOUR CAREER JOURNEY STARTS HERE
                </span>

                <h1>
                  {profileLoading
                    ? "Loading your profile..."
                    : `Welcome ${student?.name || "Student"}! ✨`}
                </h1>

                <p>
                  Discover your strengths, improve your skills
                  and find the right career path.
                </p>

                <button
                  className="primary-button"
                  onClick={() => setActivePage("Career Recommendations")}
                >
                  Explore Careers →
                </button>
              </div>

              <div className="banner-emoji">
                🚀
              </div>
            </section>

            {/* Dashboard Statistics */}
            <section className="stats-grid">

              <div className="stat-card">
                <div className="stat-icon purple">🎯</div>
                <p>Career Matches</p>
                <h2>--</h2>
                <span>
                  Explore suitable career opportunities
                </span>
              </div>

              <div className="stat-card">
                <div className="stat-icon blue">💡</div>
                <p>Skills Identified</p>
                <h2>{skillsCount}</h2>
                <span>
                  Technical skills in your profile
                </span>
              </div>

              <div className="stat-card">
                <div className="stat-icon orange">📚</div>
                <p>Profile Completion</p>
                <h2>{profileProgress}%</h2>
                <span>
                  Complete your student profile
                </span>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">📄</div>
                <p>Resume Status</p>
                <h2>New</h2>
                <span>
                  Upload your resume to analyze
                </span>
              </div>

            </section>

            {/* Main Dashboard Content */}
            <section className="content-grid">

              {/* Quick Actions */}
              <div className="content-card">

                <div className="card-heading">
                  <h3>Quick Actions</h3>
                  <p>
                    Start exploring your career opportunities.
                  </p>
                </div>

                <div className="quick-actions">

                  <button onClick={() => setActivePage("My Profile")}>
                    <span>👤</span>
                    <div>
                      <h4>Complete Profile</h4>
                      <p>Add your education and skills</p>
                    </div>
                    <b>→</b>
                  </button>

                  <button onClick={() => setActivePage("Resume Analyzer")}>
                    <span>📄</span>
                    <div>
                      <h4>Analyze Resume</h4>
                      <p>Check your resume strengths</p>
                    </div>
                    <b>→</b>
                  </button>

                  <button onClick={() => setActivePage("Skill Gap Analysis")}>
                    <span>📊</span>
                    <div>
                      <h4>Check Skill Gaps</h4>
                      <p>Discover skills to improve</p>
                    </div>
                    <b>→</b>
                  </button>

                  <button onClick={() => setActivePage("AI Career Chatbot")}>
                    <span>🤖</span>
                    <div>
                      <h4>Ask AI Assistant</h4>
                      <p>Get answers to career questions</p>
                    </div>
                    <b>→</b>
                  </button>

                </div>
              </div>

              {/* Career Development */}
              <div className="content-card career-card">

                <h3>Career Development</h3>

                <p>
                  Your Career Interest:{" "}
                  <strong>
                    {student?.career_interest || "Not selected yet"}
                  </strong>
                </p>

                <div className="journey-step">
                  <span>01</span>
                  <div>
                    <h4>Build Your Profile</h4>
                    <p>
                      Tell us about your education and skills.
                    </p>
                  </div>
                </div>

                <div className="journey-step">
                  <span>02</span>
                  <div>
                    <h4>Discover Career Paths</h4>
                    <p>
                      Explore roles matching your interests.
                    </p>
                  </div>
                </div>

                <div className="journey-step">
                  <span>03</span>
                  <div>
                    <h4>Improve Your Skills</h4>
                    <p>
                      Follow your personalized roadmap.
                    </p>
                  </div>
                </div>

              </div>

            </section>

            <footer className="dashboard-footer">
              AI Student Career Assistant · Your future, your journey.
            </footer>

          </div>
        );

      // STUDENT PROFILE
      case "My Profile":
        return <Profile />;

      // CAREER RECOMMENDATIONS
      case "Career Recommendations":
        return <CareerRecommendations />;

      // SKILL GAP ANALYSIS
      case "Skill Gap Analysis":
        return <SkillGapAnalysis />;

      // LEARNING ROADMAP
      case "Learning Roadmap":
        return <LearningRoadmap />;

      // RESUME ANALYZER
      case "Resume Analyzer":
        return <ResumeAnalyzer />;

      // INTERVIEW PREPARATION
      case "Interview Preparation":
        return <InterviewPreparation />;

      // AI CAREER CHATBOT
      case "AI Career Chatbot":
        return <AICareerChatbot />;

      // OTHER MODULES
      default: {
        const selectedItem = menuItems.find(
          item => item.name === activePage
        );

        return (
          <section className="placeholder-page">

            <div className="placeholder-icon">
              {selectedItem?.icon || "✨"}
            </div>

            <h2>{activePage}</h2>

            <p>
              This module is part of your AI Student Career Assistant.
              We will develop its functionality step by step.
            </p>

            <button
              className="primary-button"
              onClick={() => setActivePage("Overview")}
            >
              ← Back to Dashboard
            </button>

          </section>
        );
      }
    }
  };

  // MAIN APPLICATION
  return (
    <div className="app-container">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">AI</div>

          <div>
            <h2>CareerAI</h2>
            <span>Student Assistant</span>
          </div>
        </div>

        <div className="menu-heading">
          MAIN MENU
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-menu">

          {menuItems.map(item => (
            <button
              key={item.name}
              className={
                activePage === item.name
                  ? "menu-item active"
                  : "menu-item"
              }
              onClick={() => setActivePage(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}

        </nav>

        {/* Sidebar Bottom */}
        <div className="sidebar-bottom">

          <div className="backend-indicator">
            <span
              className={
                backendStatus === "Running"
                  ? "status-dot online"
                  : "status-dot"
              }
            ></span>

            Backend: {backendStatus}
          </div>

          <div className="user-profile">

            <div className="avatar">
              {student?.name
                ? student.name.charAt(0).toUpperCase()
                : "S"}
            </div>

            <div>
              <h4>{student?.name || "Student User"}</h4>
              <span>My Account</span>
            </div>

          </div>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOPBAR */}
        <header className="topbar">

          <div>
            <h2>{activePage}</h2>

            <p>
              Welcome to your personalized career workspace.
            </p>
          </div>

          <div className="topbar-right">

            <button
              className="notification"
              aria-label="Notifications"
            >
              🔔
            </button>

            <div className="avatar">
              {student?.name
                ? student.name.charAt(0).toUpperCase()
                : "S"}
            </div>

          </div>

        </header>

        {/* SELECTED PAGE */}
        {renderPage()}

      </main>

    </div>
  );
}

export default App;
