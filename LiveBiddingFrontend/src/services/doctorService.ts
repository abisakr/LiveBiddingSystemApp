
const API_BASE_URL = "https://localhost:7095/api";

// Get doctor profile
export async function fetchDoctorOwnDetails(token: string) {
  const response = await fetch(`${API_BASE_URL}/Doctor/fetchDoctorOwnDetails`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch doctor details");
  }

  return response.json();
}

async function handleResponse(response: Response) {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || JSON.stringify(errorData.errors) || "Request failed");
  }
  return response.json();
}

export const getDoctorBlogs = (token: string) => 
  fetch(`${API_BASE_URL}/Blogs/GetByDoctor`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(handleResponse);

export const getBlogCategories = (token: string) => 
  fetch(`${API_BASE_URL}/BlogCategories/getAllCategories`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(handleResponse);

export const createBlog = async (formData: FormData, token: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/Blogs/Add`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const result = await response.json();

    return result;
  } catch (error:any) {
    console.error("Error creating blog:", error);
    throw error;
  }
};
export const updateBlog = async (formData: FormData, token: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/Blogs/Update`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData
    });
    return await response.json();
  } catch (error) {
    console.error("Error updating blog:", error);
    throw error;
  }
};

export const deleteBlog = (id: number, token: string) => 
  fetch(`${API_BASE_URL}/Blogs/Delete/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  }).then(handleResponse);

export const getBlogComments = (blogId: number, token: string) => 
  fetch(`${API_BASE_URL}/BlogComments/ByBlog/${blogId}`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(handleResponse);

export const toggleBlogLike = (blogId: number, token: string) => 
  fetch(`${API_BASE_URL}/BlogLikes/ToggleLike`, {
    method: "POST",
    headers: { 
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ blogId }) // Wrapped in object
  }).then(handleResponse);

// Get doctor appointments
export async function getDoctorAppointments(doctorId: string, token: string) {
  const response = await fetch(`${API_BASE_URL}/Appointment/doctor/${doctorId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch appointments");
  }

  return response.json();
}

export async function getDoctorNotifications(token: string) {
  const response = await fetch(`${API_BASE_URL}/Notification/notifications`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  if (!response.ok) throw new Error("Failed to fetch notifications");
  return response.json();
}

export async function markNotificationAsRead(notificationId: number, token: string) {
  // Update this to your specific PUT/POST URL for marking read
  const response = await fetch(`${API_BASE_URL}/Notification/${notificationId}/read`, {
    method: "PUT", 
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  return response.json();
}

export const setDoctorAvailability = (data: any, token: string) => 
  fetch(`${API_BASE_URL}/Doctor/SetAvailability`, {
    method: "POST",
    headers: { 
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  }).then(handleResponse);



export const getDoctorAvailability = (userId: string, token: string) => 
  fetch(`${API_BASE_URL}/Doctor/GetAvailability/${userId}`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(handleResponse);

export const deleteDaySchedule = (id: number, token: string) => 
  fetch(`${API_BASE_URL}/Doctor/delete-day-Schedule`, {
    method: "DELETE",
    headers: { 
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ doctorWeeklyAvailabilityId: id })
  }).then(handleResponse);

export const deleteTimeRange = (id: number, token: string) => 
  fetch(`${API_BASE_URL}/Doctor/delete-time-range`, {
    method: "DELETE",
    headers: { 
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ timeRangeId: id })
  }).then(handleResponse);

export const getUpcommingAppointments = (token: string) => 
  fetch(`${API_BASE_URL}/Appointments/getUpcommingAppointments`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(res => res.json());

export const getTodaysDoctorAppointments = (token: string) => 
  fetch(`${API_BASE_URL}/Appointments/getTodaysDoctorAppontmentsAsync`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(res => res.json());

export const getAllDoctorAppointments = (token: string) => 
  fetch(`${API_BASE_URL}/Appointments/doctorAppointments`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(res => res.json());

export const getCompletedAppointments = (token: string) => 
  fetch(`${API_BASE_URL}/Appointments/completedAppointments`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(res => res.json());

export const updateAppointmentVisited = (appointmentId: number, token: string) => 
  fetch(`${API_BASE_URL}/Appointments/update-visited`, {
    method: "PUT",
    headers: { 
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ appointmentId })
  }).then(res => res.json());

export const updateAppointmentStatus = (appointmentId: number, status: number, token: string) => 
  fetch(`${API_BASE_URL}/Appointments/update-status`, {
    method: "PUT",
    headers: { 
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ appointmentId, status })
  }).then(res => res.json());


export const getPatientById = (patientId: number, token: string) => 
  fetch(`https://localhost:7095/api/Patients/getPatientById?patientId=${patientId}`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(res => res.json());


export const getPatientXrayHistory = (patientId: number, token: string) => 
  fetch(`https://localhost:7095/api/XRayRecords/xray-history?patientId=${patientId}`, {
    method: "GET",
    headers: { 
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    }
  }).then(res => {
    if (!res.ok) throw new Error("History not found");
    return res.json();
  });
  
  export async function editDoctorProfile(data: any, token: string) {
  const response = await fetch(`https://localhost:7095/api/AuthDoctorRegistration/editDoctorProfile`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to update profile");
  }
  return await response.json();
}