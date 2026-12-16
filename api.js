
const API_URL = "http://127.0.0.1:5000";

export async function checkBackend() {
  try {
    const response = await fetch(`${API_URL}/api/status`);

    if (!response.ok) {
      throw new Error("Backend unavailable");
    }

    return await response.json();
  } catch (error) {
    console.error("Backend connection error:", error);
    return { status: "Disconnected" };
  }
}

export async function getProfile() {
  try {
    const response = await fetch(`${API_URL}/api/profile`);

    if (!response.ok) {
      throw new Error("Unable to retrieve profile");
    }

    return await response.json();
  } catch (error) {
    console.error("Profile loading error:", error);
    return null;
  }
}

export async function saveProfile(profileData) {
  try {
    const response = await fetch(`${API_URL}/api/profile`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(profileData),
    });

    if (!response.ok) {
      throw new Error("Unable to save profile");
    }

    return await response.json();
  } catch (error) {
    console.error("Profile saving error:", error);
    return null;
  }
}
