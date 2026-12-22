import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useDropzone } from "react-dropzone";

import { useAuthStore } from "@/store/auth";
import { me } from "@/api/sign-in";
import { updateProfile, deleteAccount, deleteProfilePhoto, getProfilePhoto, uploadProfilePhoto } from "@/api/profile";
import type { Profile } from "@/api/profile/types";
import { getAccountDeletionError, type BlockedOrganization } from "./accountDeletionError";

interface DeleteAccountError {
  message: string;
  blockedOrganizations: (BlockedOrganization & { canManageMembers: boolean })[];
}

export function useProfile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingName, setIsSavingName] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpenState] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState<DeleteAccountError | null>(null);
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [isDeleteProfilePhotoDialogOpen, setIsDeleteProfilePhotoDialogOpen] = useState(false);
  const [isDeletingProfilePhoto, setIsDeletingProfilePhoto] = useState(false);
  const [isLoadingProfilePhoto, setIsLoadingProfilePhoto] = useState(false);
  const [isSavingProfilePhoto, setIsSavingProfilePhoto] = useState(false);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState<string | null>(null);
  const profilePhotoPreviewUrl = useRef<string | null>(null);

  const updateProfilePhotoPreview = (file: File | null) => {
    if (profilePhotoPreviewUrl.current) {
      URL.revokeObjectURL(profilePhotoPreviewUrl.current);
    }

    const previewUrl = file ? URL.createObjectURL(file) : null;

    profilePhotoPreviewUrl.current = previewUrl;
    setProfilePhotoPreview(previewUrl);
  };

  const onDrop = (files: File[]) => {
    const file = files[0] ?? null;

    setProfilePhoto(file);
    updateProfilePhotoPreview(file);
  };

  const onSaveProfilePhoto = async () => {
    if (!profilePhoto || isSavingProfilePhoto) return;

    setIsSavingProfilePhoto(true);

    try {
      const { fileKey, photoUrl } = await uploadProfilePhoto(profilePhoto);

      saveProfilePhotoToStore(fileKey, photoUrl);
      setProfile((currentProfile) =>
        currentProfile ? { ...currentProfile, fileKey } : currentProfile,
      );
      setProfilePhoto(null);
      updateProfilePhotoPreview(null);

      toast.success("Foto salva com sucesso!");
    } catch (error) {
      toast.error("Erro ao enviar foto do perfil");

      console.log(error);
    } finally {
      setIsSavingProfilePhoto(false);
    }
  };

  const onRemoveProfilePhoto = () => {
    setProfilePhoto(null);
    updateProfilePhotoPreview(null);
  };

  useEffect(
    () => () => {
      if (profilePhotoPreviewUrl.current) {
        URL.revokeObjectURL(profilePhotoPreviewUrl.current);
      }
    },
    [],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024,
    onDropRejected: () => toast.error("Escolha uma imagem de até 5 MB"),
  });

  const authUser = useAuthStore((state) => state.user);
  const organizations = useAuthStore((state) => state.organizations);
  const setUser = useAuthStore((state) => state.setUser);
  const saveProfilePhotoToStore = useAuthStore((state) => state.setProfilePhoto);
  const clearProfilePhotoFromStore = useAuthStore((state) => state.clearProfilePhoto);
  const setSelectedOrganization = useAuthStore((state) => state.setSelectedOrganization);
  const logout = useAuthStore((state) => state.logout);

  const onProfilePhotoPreviewError = () => {
    setIsLoadingProfilePhoto(false);
    updateProfilePhotoPreview(null);
    clearProfilePhotoFromStore();
  };

  const onProfilePhotoPreviewLoad = () => setIsLoadingProfilePhoto(false);

  const onConfirmDeleteProfilePhoto = async () => {
    if (!profile?.fileKey || isDeletingProfilePhoto) return;

    setIsDeletingProfilePhoto(true);

    try {
      await deleteProfilePhoto();

      setProfilePhoto(null);
      updateProfilePhotoPreview(null);
      clearProfilePhotoFromStore();
      setProfile((currentProfile) =>
        currentProfile ? { ...currentProfile, fileKey: null } : currentProfile,
      );

      setIsDeleteProfilePhotoDialogOpen(false);
      toast.success("Foto do perfil excluída com sucesso!");
    } catch (error) {
      toast.error("Erro ao excluir foto do perfil");
      console.log(error);
    } finally {
      setIsDeletingProfilePhoto(false);
    }
  };

  useEffect(() => {
    async function fetchProfile() {
      try {
        const data = await me();

        setProfile(data);

        if (data.fileKey) {
          setIsLoadingProfilePhoto(true);

          try {
            const photo = await getProfilePhoto();

            if (photo?.fileKey === data.fileKey) {
              saveProfilePhotoToStore(photo.fileKey, photo.signedUrl);
            } else {
              clearProfilePhotoFromStore();
              setIsLoadingProfilePhoto(false);
            }
          } catch (error) {
            console.log(error);
            setIsLoadingProfilePhoto(false);
          }
        } else {
          clearProfilePhotoFromStore();
          setIsLoadingProfilePhoto(false);
        }
      } catch (error) {
        toast.error("Erro ao carregar perfil");

        console.log(error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchProfile();
  }, [clearProfilePhotoFromStore, saveProfilePhotoToStore]);

  const onSubmitName = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!profile) return;

    const formData = new FormData(e.currentTarget);
    const name = (formData.get("name") as string).trim();

    if (!name) {
      toast.error("O nome não pode estar vazio");

      return;
    }

    setIsSavingName(true);

    try {
      const updatedProfile = await updateProfile(profile.id, { name });

      setProfile(updatedProfile);
      setUser({ ...authUser, id: updatedProfile.id, name: updatedProfile.name, email: updatedProfile.email });

      toast.success("Nome atualizado com sucesso!");
    } catch (error) {
      toast.error("Erro ao atualizar nome");

      console.log(error);
    } finally {
      setIsSavingName(false);
    }
  };

  const onSubmitPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!profile) return;

    const form = e.currentTarget;
    const formData = new FormData(form);
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (password.length < 6) {
      toast.error("A nova senha deve ter pelo menos 6 caracteres");

      return;
    }

    if (password !== confirmPassword) {
      toast.error("As senhas não coincidem");

      return;
    }

    setIsSavingPassword(true);

    try {
      await updateProfile(profile.id, { password });

      form.reset();

      toast.success("Senha atualizada com sucesso!");
    } catch (error) {
      toast.error("Erro ao atualizar senha");

      console.log(error);
    } finally {
      setIsSavingPassword(false);
    }
  };

  const setIsDeleteDialogOpen = (open: boolean) => {
    setIsDeleteDialogOpenState(open);

    if (!open) {
      setDeleteAccountError(null);
    }
  };

  const onConfirmDeleteAccount = async () => {
    if (!profile || isDeletingAccount) return;

    setIsDeletingAccount(true);
    setDeleteAccountError(null);

    try {
      await deleteAccount(profile.id);

      setIsDeleteDialogOpen(false);
      logout();

      toast.success("Conta excluída com sucesso!");

      navigate("/sign-in", { replace: true });
    } catch (error) {
      console.log(error);

      const { message, blockedOrganizations } = getAccountDeletionError(error);

      setDeleteAccountError({
        message,
        blockedOrganizations: blockedOrganizations.map((organization) => ({
          ...organization,
          canManageMembers: organizations.some(
            (org) => org.id === organization.id && org.role === "ADMIN",
          ),
        })),
      });
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const onManageBlockedOrganizationMembers = (organizationId: string) => {
    const organization = organizations.find((org) => org.id === organizationId && org.role === "ADMIN");

    if (!organization) return;

    setSelectedOrganization(organization);
    setIsDeleteDialogOpen(false);

    navigate("/members");
  };

  return {
    profile,
    hasSavedProfilePhoto: Boolean(profile?.fileKey),
    profilePhoto,
    profilePhotoPreview: profilePhotoPreview ?? authUser?.avatar ?? null,
    isLoadingProfilePhoto,
    onProfilePhotoPreviewError,
    onProfilePhotoPreviewLoad,
    isSavingProfilePhoto,
    isDeleteProfilePhotoDialogOpen,
    isDeletingProfilePhoto,
    setIsDeleteProfilePhotoDialogOpen,
    onSaveProfilePhoto,
    onRemoveProfilePhoto,
    onConfirmDeleteProfilePhoto,
    getRootProps,
    getInputProps,
    isDragActive,
    isLoading,
    isSavingName,
    isSavingPassword,
    isDeleteDialogOpen,
    isDeletingAccount,
    deleteAccountError,
    setIsDeleteDialogOpen,
    onConfirmDeleteAccount,
    onManageBlockedOrganizationMembers,
    onSubmitName,
    onSubmitPassword,
  };
}
