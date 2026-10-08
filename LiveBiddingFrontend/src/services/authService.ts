import type { ApiResponse, AdminProfile, AdminDashboardStats, AdminDoctorItem, AdminPatient, AdminFeedback, BlogCategory, PatientRegisterRequest, PatientLoginRequest, DoctorLoginRequest, DoctorRegisterRequest, Specialization, XRayHistoryRecord, LoginRequest } from "../types/auth";

const API_BASE_URL = "https://localhost:7095/api";

//For registering a new user
export async function patientRegisterUser(
  data: PatientRegisterRequest
) {
  const response = await fetch(
    "https://localhost:7095/api/AuthPatientRegistration/register-patient",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );
const result = await response.json();
  if (!response.ok) {

    throw new Error( result.message);
  }

  return result;
}

//for registering a new doctor user
export async function doctorRegisterUser(
  data: DoctorRegisterRequest
) {
  const response = await fetch(
    "https://localhost:7095/api/AuthDoctorRegistration/register-doctor",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );

  const result=await response.json();
  if (!response.ok) {
    throw new Error(result.message || "Failed to register doctor");
  }
return result;  
}

//For logging in an existing user
export async function LoginUser(data: any) {
  const response = await fetch(
    "https://localhost:7095/api/UserAccount/login",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );

  const text = await response.text();
  let result: any = text;
  
  try {
    if (text) result = JSON.parse(text);
  } catch (e) {
    // Ignore parse errors, treat as raw text
  }

  // Handle errors
  if (!response.ok) {
    let errorMessage = "Invalid email or password.";

    if (typeof result === 'object' && result !== null) {
      if (result.errors) {
        const firstErrorKey = Object.keys(result.errors)[0];
        if (firstErrorKey && result.errors[firstErrorKey].length > 0) {
          errorMessage = result.errors[firstErrorKey][0];
        }
      } else if (result.message) {
        errorMessage = result.message;
      } else if (result.title) {
        errorMessage = result.title;
      }
    } else if (typeof result === 'string' && result.trim() !== '') {
      errorMessage = result;
    }

    throw new Error(errorMessage);
  }

  return result;
}
//For logging in an existing doctor user
export async function DoctorLoginUser(
  data: DoctorLoginRequest
) {
  const response = await fetch(
    "https://localhost:7095/api/UserAccount/login",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );
 const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message);
  }

  return result;
}

export const getSpecializations = async (token?: string): Promise<Specialization[]> => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/Specializations/getAllSpecialization`, {
    method: "GET",
    headers,
  });

  if (!response.ok) {
    throw new Error("Failed to fetch specializations");
  }

  const data = await response.json();

  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  if (Array.isArray(data?.specializations)) {
    return data.specializations;
  }

  return [];
};

export async function addSpecialization(name: string, token: string): Promise<Specialization> {
  const response = await fetch(`${API_BASE_URL}/Specializations/add`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify({ name }),
  });

  if (!response.ok) {
    throw new Error("Failed to add specialization");
  }

  const result = await response.json() as ApiResponse<Specialization>;

  if (!result.success) {
    throw new Error(result.message || "Failed to add specialization");
  }

  return result.data;
};

export async function updateSpecialization(specializationId: number, name: string, token: string): Promise<Specialization> {
  const response = await fetch(`${API_BASE_URL}/Specializations/update/${specializationId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify({ name }),
  });

  if (!response.ok) {
    throw new Error("Failed to update specialization");
  }

  const result = await response.json() as ApiResponse<Specialization>;

  if (!result.success) {
    throw new Error(result.message || "Failed to update specialization");
  }

  return result.data;
};

export async function deleteSpecialization(specializationId: number, token: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/Specializations/delete/${specializationId}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(errorBody || "Failed to delete specialization");
  }

  if (response.status !== 204) {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const result = await response.json() as ApiResponse<unknown>;
      if (!result.success) {
        throw new Error(result.message || 'Failed to delete specialization');
      }
    }
  }
};

export async function getAdminDashboard(token: string): Promise<AdminDashboardStats> {
  const response = await fetch(`${API_BASE_URL}/Admin/dashboard`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch admin dashboard stats");
  }

  const result = await response.json() as ApiResponse<AdminDashboardStats & { totaDoctorlBlogs?: number }>;

  if (!result.success) {
    throw new Error(result.message || "Failed to fetch admin dashboard stats");
  }

  return {
    ...result.data,
    totalDoctorBlogs: result.data.totalDoctorBlogs ?? result.data.totaDoctorlBlogs ?? 0,
  };
};

export async function setDoctorStatus(doctorId: number, status: 'Verified' | 'Rejected', token: string): Promise<void> {
  const statusValue = status === 'Verified' ? 1 : 2;
  const response = await fetch(`${API_BASE_URL}/Admin/verify/${doctorId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify(statusValue),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(errorBody || `Failed to set doctor status to ${status}`);
  }

  if (response.status !== 204) {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const result = await response.json() as ApiResponse<unknown>;
      if (!result.success) {
        throw new Error(result.message || `Failed to set doctor status to ${status}`);
      }
    }
  }
};

export async function verifyDoctor(doctorId: number, token: string): Promise<void> {
  return setDoctorStatus(doctorId, 'Verified', token);
};

export async function rejectDoctor(doctorId: number, token: string): Promise<void> {
  return setDoctorStatus(doctorId, 'Rejected', token);
};

const parseDoctorListResponse = (result: ApiResponse<AdminDoctorItem[]>): AdminDoctorItem[] => {
  if (result.success) {
    return result.data ?? [];
  }

  if (result.data == null) {
    return [];
  }

  throw new Error(result.message || 'Failed to fetch doctor list');
};

export async function getAdminVerifiedDoctors(token: string): Promise<AdminDoctorItem[]> {
  const response = await fetch(`${API_BASE_URL}/Admin/verified`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch verified doctors");
  }

  const result = await response.json() as ApiResponse<AdminDoctorItem[]>;
  return parseDoctorListResponse(result);
};

export async function getAdminPendingDoctors(token: string): Promise<AdminDoctorItem[]> {
  const response = await fetch(`${API_BASE_URL}/Admin/pending`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch pending doctors");
  }

  const result = await response.json() as ApiResponse<AdminDoctorItem[]>;
  return parseDoctorListResponse(result);
};

export async function getAdminRejectedDoctors(token: string): Promise<AdminDoctorItem[]> {
  const response = await fetch(`${API_BASE_URL}/Admin/rejected`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch rejected doctors");
  }

  const result = await response.json() as ApiResponse<AdminDoctorItem[]>;
  return parseDoctorListResponse(result);
};

export async function getAllPatients(token: string): Promise<AdminPatient[]> {
  const response = await fetch(`${API_BASE_URL}/Patients/getAllPatients`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch patients");
  }

  const data = await response.json();
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  const result = data as ApiResponse<AdminPatient[]>;
  if (!result.success && result.data == null) {
    return [];
  }

  if (!result.success) {
    throw new Error(result.message || "Failed to fetch patients");
  }

  return result.data;
};

export async function getAllFeedbacks(token: string): Promise<AdminFeedback[]> {
  const response = await fetch(`${API_BASE_URL}/Feedbacks/getAllFeedbacks`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch feedbacks");
  }

  const data = await response.json();
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  const result = data as ApiResponse<AdminFeedback[]>;
  if (!result.success && result.data == null) {
    return [];
  }

  if (!result.success) {
    throw new Error(result.message || "Failed to fetch feedbacks");
  }

  return result.data;
};

export async function getXRayHistory(token: string): Promise<XRayHistoryRecord[]> {
  const response = await fetch(`${API_BASE_URL}/XRayRecords/xray-history`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch x-ray history");
  }

  const data = await response.json();
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  const result = data as ApiResponse<XRayHistoryRecord[]>;
  if (!result.success && result.data == null) {
    return [];
  }

  if (!result.success) {
    throw new Error(result.message || "Failed to fetch x-ray history");
  }

  return result.data;
};

export async function getBlogCategories(token: string): Promise<BlogCategory[]> {
  const response = await fetch(`${API_BASE_URL}/BlogCategories/getAllCategories`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch blog categories");
  }

  const data = await response.json();

  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  if (Array.isArray(data?.categories)) {
    return data.categories;
  }

  const result = data as ApiResponse<BlogCategory[]>;

  if (!result.success && result.data == null) {
    return [];
  }

  if (!result.success) {
    throw new Error(result.message || "Failed to fetch blog categories");
  }

  return result.data;
};

export async function addBlogCategory(name: string, token: string): Promise<BlogCategory> {
  const response = await fetch(`${API_BASE_URL}/BlogCategories/add`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify({ name }),
  });

  if (!response.ok) {
    throw new Error("Failed to add blog category");
  }

  const result = await response.json() as ApiResponse<BlogCategory>;

  if (!result.success) {
    throw new Error(result.message || "Failed to add blog category");
  }

  return result.data;
};

export async function updateBlogCategory(categoryId: number, name: string, token: string): Promise<BlogCategory> {
  const response = await fetch(`${API_BASE_URL}/BlogCategories/update`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify({ categoryId, name }),
  });

  if (!response.ok) {
    throw new Error("Failed to update blog category");
  }

  const result = await response.json() as ApiResponse<BlogCategory>;

  if (!result.success) {
    throw new Error(result.message || "Failed to update blog category");
  }

  return result.data;
};

export async function deleteBlogCategory(categoryId: number, token: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/BlogCategories/delete/${categoryId}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(errorBody || "Failed to delete blog category");
  }

  if (response.status !== 204) {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const result = await response.json() as ApiResponse<unknown>;
      if (!result.success) {
        throw new Error(result.message || 'Failed to delete blog category');
      }
    }
  }
};

export async function getAdminProfile(token: string): Promise<AdminProfile> {
  const response = await fetch(`${API_BASE_URL}/AdminAccount/profile`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch admin profile");
  }

  const result = await response.json() as ApiResponse<AdminProfile>;

  if (!result.success) {
    throw new Error(result.message || "Failed to fetch admin profile");
  }

  return result.data;
};

// Updated to handle actual file uploads
export async function uploadOrReplaceProfilePicture(files: File, token: string) {
  const formData = new FormData();
  formData.append("file", files); // The key 'profilePicture' must match your backend parameter name

  const response = await fetch(`${API_BASE_URL}/Image/uploadOrReplaceProfilePicture`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
    },
    body: formData,
  });

  const result= await response.json();
  if (!response.ok) {
    throw new Error(result.message || "Failed to upload profile picture");
  }
return result;
}
// 1. Get Today's Appointments for the logged-in Patient
export async function getTodaysPatientAppointments(token: string) {
  const response = await fetch(`${API_BASE_URL}/Appointments/getTodaysPatientAppontment`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }
  return response.json();
}

// 2. Get All Upcoming Appointments for the logged-in Patient
export async function getUpcomingAppointments(token: string) {
  const response = await fetch(`${API_BASE_URL}/Appointments/getUpcommingAppointments`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }
  return response.json();
}

export async function getAllPatientAppointments(token: string) {
  const response = await fetch(`${API_BASE_URL}/Appointments/patient`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }
  return response.json();
}

export const markNotificationAsRead = async (notificationId: number, token: string) => {
  const response = await fetch(`https://localhost:7095/api/Notification/isRead?notificationId=${notificationId}`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "accept": "*/*"
    }
  });
  if (!response.ok) throw new Error("Failed to update notification status");
  return response.json();
};

export async function editPatientProfile(data: any, token: string) {
  const response = await fetch(`https://localhost:7095/api/AuthPatientRegistration/editPatientProfile`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
   const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message);
  }
  return result;
}