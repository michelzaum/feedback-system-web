import axios from "axios";
import { api } from "../request";
import type {
  CreateProfilePhotoUploadUrlPayload,
  CreateProfilePhotoUploadUrlResponse,
  Profile,
  UpdateProfilePayload,
} from "./types";

const PROFILE_PHOTO_UPLOAD_URL_ENDPOINT = "/me/profile-photo/upload-url";
const PROFILE_PHOTO_URL_ENDPOINT = "/me/profile-photo/url";
const PROFILE_PHOTO_ENDPOINT = "/me/profile-photo";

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

export async function getProfilePhoto(): Promise<{ signedUrl: string; fileKey: string } | null> {
  try {
    const { data } = await api.get<{ signedUrl: string; fileKey: string }>(PROFILE_PHOTO_URL_ENDPOINT);

    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }

    throw error;
  }
}

export async function deleteProfilePhoto(): Promise<void> {
  await api.delete(PROFILE_PHOTO_ENDPOINT);
}

export async function uploadProfilePhoto(file: File): Promise<{ fileKey: string; photoUrl: string }> {
  const { signedUrl, fileKey } = await createProfilePhotoUploadUrl({
    fileName: file.name,
    contentType: file.type,
  });

  await axios.put(signedUrl, file, {
    headers: {
      "Content-Type": file.type,
    },
  });

  const photo = await getProfilePhoto();

  if (!photo) {
    throw new Error("Uploaded profile photo could not be retrieved");
  }

  return { fileKey: photo.fileKey || fileKey, photoUrl: photo.signedUrl };
}
