
from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3
import re
from io import BytesIO
from pypdf import PdfReader

app = Flask(__name__)
CORS(app)

app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024

DATABASE = "career_assistant.db"


def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


def initialize_database():
    conn = get_db_connection()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS student_profile (
            id INTEGER PRIMARY KEY,
            name TEXT,
            email TEXT,
            college TEXT,
            degree TEXT,
            branch TEXT,
            graduation_year TEXT,
            skills TEXT,
            career_interest TEXT,
            projects TEXT
        )
    """)

    conn.commit()
    conn.close()


# Career skills database
CAREER_SKILLS = {
    "AI / ML Engineer": [
        "python", "machine learning", "ml",
        "tensorflow", "pytorch", "scikit-learn",
        "numpy", "pandas", "nlp"
    ],

    "Data Analyst": [
        "python", "sql", "excel", "power bi",
        "tableau", "pandas", "numpy",
        "statistics", "data visualization"
    ],

    "Python Developer": [
        "python", "flask", "django",
        "sql", "api", "git"
    ],

    "Full Stack Developer": [
        "html", "css", "javascript",
        "react", "node", "flask", "sql"
    ],

    "Software Developer": [
        "java", "python", "c++",
        "dsa", "oops", "sql", "git"
    ],

    "Business Analyst": [
        "sql", "excel", "power bi",
        "tableau", "statistics",
        "data visualization"
    ]
}


# Home API
@app.route("/")
def home():
    return jsonify({
        "message": "AI Student Career Assistant Backend is running!",
        "status": "success"
    })


# Backend status API
@app.route("/api/status")
def status():
    return jsonify({
        "application": "AI Student Career Assistant",
        "backend": "Flask",
        "status": "Running"
    })


# Get student profile
@app.route("/api/profile", methods=["GET"])
def get_profile():
    conn = get_db_connection()

    profile = conn.execute(
        "SELECT * FROM student_profile WHERE id = 1"
    ).fetchone()

    conn.close()

    if profile is None:
        return jsonify(None)

    return jsonify(dict(profile))


# Save student profile
@app.route("/api/profile", methods=["POST"])
def save_profile():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "Invalid profile data"
        }), 400

    fields = [
        "name", "email", "college", "degree", "branch",
        "graduation_year", "skills", "career_interest", "projects"
    ]

    values = [data.get(field, "") for field in fields]

    conn = get_db_connection()

    conn.execute("""
        INSERT INTO student_profile (
            id, name, email, college, degree, branch,
            graduation_year, skills, career_interest, projects
        )
        VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            name = excluded.name,
            email = excluded.email,
            college = excluded.college,
            degree = excluded.degree,
            branch = excluded.branch,
            graduation_year = excluded.graduation_year,
            skills = excluded.skills,
            career_interest = excluded.career_interest,
            projects = excluded.projects
    """, values)

    conn.commit()
    conn.close()

    return jsonify({
        "status": "success",
        "message": "Student profile saved successfully!"
    })


# Career recommendations API
@app.route("/api/career-recommendations", methods=["GET"])
def career_recommendations():

    conn = get_db_connection()

    profile = conn.execute(
        "SELECT * FROM student_profile WHERE id = 1"
    ).fetchone()

    conn.close()

    if profile is None:
        return jsonify({
            "status": "error",
            "message": "Please complete your student profile first.",
            "recommendations": []
        }), 404

    student_skills = {
        skill.strip().lower()
        for skill in (profile["skills"] or "").split(",")
        if skill.strip()
    }

    if not student_skills:
        return jsonify({
            "status": "success",
            "message": "Please add your technical skills to your profile.",
            "recommendations": []
        })

    interest = (profile["career_interest"] or "").strip().lower()

    recommendations = []

    for career, required_skills in CAREER_SKILLS.items():

        matched_skills = [
            skill for skill in required_skills
            if skill in student_skills
        ]

        missing_skills = [
            skill for skill in required_skills
            if skill not in student_skills
        ]

        score = round(
            (len(matched_skills) / len(required_skills)) * 100
        )

        if interest and interest in career.lower():
            score = min(score + 10, 100)

        if matched_skills:
            recommendations.append({
                "career": career,
                "match_percentage": score,
                "matched_skills": matched_skills,
                "missing_skills": missing_skills,
                "reason": (
                    f"You already have {len(matched_skills)} "
                    f"relevant skills for this career."
                )
            })

    recommendations.sort(
        key=lambda item: item["match_percentage"],
        reverse=True
    )

    return jsonify({
        "status": "success",
        "message": "Career recommendations generated successfully!",
        "recommendations": recommendations
    })


# Check whether a skill appears in resume text
def skill_exists(skill, text):
    pattern = (
        r"(?<![a-z0-9])"
        + re.escape(skill.lower())
        + r"(?![a-z0-9])"
    )

    return re.search(pattern, text.lower()) is not None


# Resume Analyzer API
@app.route("/api/analyze-resume", methods=["POST"])
def analyze_resume():

    if "resume" not in request.files:
        return jsonify({
            "status": "error",
            "message": "Please upload a PDF resume."
        }), 400

    file = request.files["resume"]

    if file.filename == "":
        return jsonify({
            "status": "error",
            "message": "No file selected."
        }), 400

    if not file.filename.lower().endswith(".pdf"):
        return jsonify({
            "status": "error",
            "message": "Only PDF files are supported."
        }), 400

    try:
        pdf = PdfReader(BytesIO(file.read()))

        if pdf.is_encrypted:
            return jsonify({
                "status": "error",
                "message": "Please upload an unlocked PDF."
            }), 400

        resume_text = ""

        for page in pdf.pages:
            resume_text += (page.extract_text() or "") + "\n"

    except Exception:
        return jsonify({
            "status": "error",
            "message": "Unable to read this PDF. Please upload a valid PDF."
        }), 400

    if not resume_text.strip():
        return jsonify({
            "status": "error",
            "message": "No readable text found. This may be a scanned PDF."
        }), 400

    text = resume_text.lower()

    # Detect important resume sections
    section_keywords = {
        "Contact Information": [
            "email", "phone", "mobile", "linkedin"
        ],
        "Professional Summary": [
            "summary", "objective", "profile"
        ],
        "Education": [
            "education", "academic qualification"
        ],
        "Experience / Projects": [
            "experience", "internship", "projects",
            "work experience"
        ],
        "Skills": [
            "skills", "technical skills", "key skills"
        ]
    }

    sections_found = []
    missing_sections = []

    for section, keywords in section_keywords.items():
        if any(keyword in text for keyword in keywords):
            sections_found.append(section)
        else:
            missing_sections.append(section)

    # Detect skills from our career skills database
    all_skills = sorted({
        skill
        for skills in CAREER_SKILLS.values()
        for skill in skills
    })

    detected_skills = [
        skill for skill in all_skills
        if skill_exists(skill, text)
    ]

    # Read the student's selected career
    conn = get_db_connection()

    profile = conn.execute(
        "SELECT * FROM student_profile WHERE id = 1"
    ).fetchone()

    conn.close()

    career = "Data Analyst"

    if profile and profile["career_interest"]:
        selected_career = profile["career_interest"].strip()

        matching_career = next(
            (
                name for name in CAREER_SKILLS
                if name.lower() == selected_career.lower()
            ),
            None
        )

        if matching_career:
            career = matching_career

    required_skills = CAREER_SKILLS[career]

    matched_skills = [
        skill for skill in required_skills
        if skill_exists(skill, text)
    ]

    missing_skills = [
        skill for skill in required_skills
        if skill not in matched_skills
    ]

    # Basic resume score out of 100
    section_score = len(sections_found) * 12

    skill_score = min(len(detected_skills) * 3, 25)

    if len(resume_text) > 2000:
        length_score = 15
    elif len(resume_text) > 1000:
        length_score = 10
    elif len(resume_text) > 300:
        length_score = 5
    else:
        length_score = 0

    resume_score = min(
        section_score + skill_score + length_score,
        100
    )

    # Generate suggestions
    suggestions = []

    if "Contact Information" in missing_sections:
        suggestions.append(
            "Add your email address, phone number and LinkedIn profile."
        )

    if "Professional Summary" in missing_sections:
        suggestions.append(
            "Add a short professional summary or career objective."
        )

    if "Education" in missing_sections:
        suggestions.append(
            "Include your educational qualifications."
        )

    if "Experience / Projects" in missing_sections:
        suggestions.append(
            "Add internships, work experience or academic projects."
        )

    if "Skills" in missing_sections:
        suggestions.append(
            "Add a clearly labelled technical skills section."
        )

    if missing_skills:
        suggestions.append(
            "Consider learning and adding relevant skills for "
            + career + ": " + ", ".join(missing_skills)
        )

    if not suggestions:
        suggestions.append(
            "Good work! Keep your resume updated with your latest projects."
        )

    return jsonify({
        "status": "success",
        "message": "Resume analyzed successfully!",
        "resume_score": resume_score,
        "career": career,
        "detected_skills": detected_skills,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "sections_found": sections_found,
        "missing_sections": missing_sections,
        "suggestions": suggestions
    })


# File size error
@app.errorhandler(413)
def file_too_large(error):
    return jsonify({
        "status": "error",
        "message": "File is too large. Maximum allowed size is 5 MB."
    }), 413


if __name__ == "__main__":
    initialize_database()
    app.run(debug=True, port=5000)
