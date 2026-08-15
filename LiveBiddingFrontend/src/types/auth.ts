export type LoginRequest = {
  email: string;
  password: string;
};



export type PatientRegisterRequest = {
  fullName: string;
  email: string;
  phoneNumber: string;
  dateOfBirth: string;
  gender: number;
  address: string;
  latitude?: number;
  longitude?: number;
  password: string;
};

export type DoctorRegisterRequest = {
  fullName: string;
  email: string;
  phoneNumber: string;
  degree: string;
  experience: number;
  registrationId: string;
  clinicAddress: string;
  specializationId: number;
  latitude?: number;
  longitude?: number;
  password: string;
};

export type Specialization = {
  specializationId: number;
  name: string;
};

export type DoctorProfile = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  registrationId: string;
  specialization: string;
  yearsOfExperience: number;
};

export type Notification = {
  id: string;
  title: string;
  message: string;
  type: 'appointment' | 'message' | 'urgent' | 'info';
  read: boolean;
  createdAt: string;
};

export type Blog = {
  id: string;
  title: string;
  content: string;
  categoryId: number;
  blogPictureUrl?: string;
  createdAt: string;
  updatedAt: string;
};

export type Appointment = {
  id: string;
  patientName: string;
  date: string;
  time: string;
  reason: string;
  status: 'scheduled' | 'completed' | 'cancelled';
};

export type AdminProfile = {
  userId: string;
  fullName: string;
  profilePictureUrl: string;
  email: string;
};

export type AdminDashboardStats = {
  totalDoctors: number;
  totalPatients: number;
  totalPneumoniaChecked: number;
  totalAppointments: number;
  totalDoctorBlogs: number;
};

export type AdminDoctorItem = {
  doctorId: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  degree: string;
  experience: number;
  registrationId: string;
  clinicAddress: string;
  specialization: string;
  status: string;
  profilePictureUrl?: string | null;
};

export type AdminFeedback = {
  feedbackId: number;
  email: string;
  description: string;
  createdDate: string;
};

export type XRayHistoryRecord = {
  xRayImageUrl: string;
  result: string;
  confidence: number;
  gradCamUrl: string;
  recommendedHospital: string;
  dateTime: string;
};

export type AdminPatient = {
  userId: string;
  fullName: string;
  profilePictureUrl: string | null;
  email: string;
  phoneNumber: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  latitude: number;
  longitude: number;
};

export type BlogCategory = {
  categoryId: number;
  name: string;
};

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};
export type PatientProfile = {
  userId: string;
  fullName: string;
  profilePictureUrl: string | null;
  email: string;
  phoneNumber: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  latitude: number;
  longitude: number;
}
