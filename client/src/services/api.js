const API_URL = "https://medicare-4cjd.onrender.com/api";
// Common API response handler
const handleResponse = async (response) => {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

// Register user
export const registerUser = async (userData) => {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  return handleResponse(response);
};

// Login user
export const loginUser = async (userData) => {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  return handleResponse(response);
};

// Get all medicines
export const getMedicines = async (token) => {
  const response = await fetch(`${API_URL}/medicines`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return handleResponse(response);
};

// Add medicine
export const addMedicine = async (medicineData, token) => {
  const response = await fetch(`${API_URL}/medicines`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(medicineData),
  });

  return handleResponse(response);
};

// Update medicine
export const updateMedicine = async (id, medicineData, token) => {
  const response = await fetch(`${API_URL}/medicines/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(medicineData),
  });

  return handleResponse(response);
};

// Delete medicine
export const deleteMedicine = async (id, token) => {
  const response = await fetch(`${API_URL}/medicines/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return handleResponse(response);
};

// Mark medicine as Taken
export const markMedicineTaken = async (id, token) => {
  const response = await fetch(`${API_URL}/medicines/${id}/taken`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return handleResponse(response);
};