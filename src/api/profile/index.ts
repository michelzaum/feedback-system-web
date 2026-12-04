import { api } from "../request";
import type {
  CreateProfilePhotoUploadUrlPayload,
  CreateProfilePhotoUploadUrlResponse,
  Profile,
  UpdateProfilePayload,
} from "./types";

const PROFILE_PHOTO_UPLOAD_URL_ENDPOINT = "https://api-for-upload.example/profile-photos/presigned-url";

export async function updateProfile(userId: string, payload: UpdateProfilePayload): Promise<Profile> {
  const { data } = await api.patch<Profile>(`/users/${userId}`, payload);
  return data;
}

export async function deleteAccount(userId: string): Promise<void> {
  await api.delete(`/users/${userId}`);
}

export async function createProfilePhotoUploadUrl(
  payload: CreateProfilePhotoUploadUrlPayload,
): Promise<CreateProfilePhotoUploadUrlResponse> {
  const { data } = await api.post<CreateProfilePhotoUploadUrlResponse>(PROFILE_PHOTO_UPLOAD_URL_ENDPOINT, payload);

  return data;
}
