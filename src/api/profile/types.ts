export interface Profile {
  id: string;
  name: string;
  email: string;
  fileKey?: string | null;
  createdAt?: string;
}

export interface UpdateProfilePayload {
  name?: string;
  password?: string;
}

export interface CreateProfilePhotoUploadUrlPayload {
  fileName: string;
  contentType: string;
}

export interface CreateProfilePhotoUploadUrlResponse {
  signedUrl: string;
  fileKey: string;
}
