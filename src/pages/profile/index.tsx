import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRight, Check, ImagePlus, KeyRound, Loader2, Save, Trash2, TriangleAlert, UserRound, X } from "lucide-react";
import { useProfile } from "./useProfile";

export function Profile() {
  const {
    profile,
    hasSavedProfilePhoto,
    profilePhoto,
    profilePhotoPreview,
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
    onSubmitName,
    onSubmitPassword,
    setIsDeleteDialogOpen,
    onConfirmDeleteAccount,
    onManageBlockedOrganizationMembers,
  } = useProfile();

  return (
    <div className="flex flex-1 flex-col gap-6 bg-neutral-50 p-4 pt-0 dark:bg-neutral-950 md:p-6 md:pt-2">
      <header className="flex flex-col gap-5 rounded-xl border bg-card p-5 shadow-sm md:flex-row md:items-center md:justify-between md:p-6">
        <div className="flex items-start gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <UserRound className="size-5" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">Sua conta</p>
            <h1 className="text-2xl font-semibold tracking-tight">Perfil</h1>
            <p className="text-sm text-muted-foreground">Consulte suas informações e atualize seu nome e senha.</p>
          </div>
        </div>
      </header>

      {isLoading ? (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
          {[0, 1].map((item) => (
            <Card key={item}>
              <CardHeader className="border-b bg-muted/20">
                <div className="h-5 w-40 animate-pulse rounded-md bg-muted/50" />
                <div className="h-4 w-64 animate-pulse rounded-md bg-muted/50" />
              </CardHeader>
              <CardContent className="space-y-5 p-6">
                {[0, 1, 2].map((field) => (
                  <div key={field} className="space-y-2">
                    <div className="h-4 w-24 animate-pulse rounded-md bg-muted/50" />
                    <div className="h-10 animate-pulse rounded-lg bg-muted/50" />
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : !profile ? (
        <Card className="flex min-h-64 flex-col items-center justify-center border-dashed bg-card/60 px-6 text-center">
          <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <UserRound className="size-6" />
          </div>
          <CardTitle className="text-base">Não foi possível carregar seu perfil</CardTitle>
          <CardDescription className="mt-2 max-w-sm">Tente recarregar a página em alguns instantes.</CardDescription>
        </Card>
      ) : (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
          <Card>
            <CardHeader className="border-b bg-muted/20">
              <CardTitle className="text-base">Foto do perfil</CardTitle>
              <CardDescription>Escolha uma imagem para identificar sua conta.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-5 p-6">
              <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-muted-foreground">
                {profilePhotoPreview && (
                  <img
                    src={profilePhotoPreview}
                    alt="Prévia da foto do perfil"
                    className={`size-full object-cover ${isLoadingProfilePhoto ? "opacity-0" : ""}`}
                    onLoad={onProfilePhotoPreviewLoad}
                    onError={onProfilePhotoPreviewError}
                  />
                )}
                {isLoadingProfilePhoto ? (
                  <Loader2 className="absolute size-7 animate-spin" />
                ) : !profilePhotoPreview ? (
                  <UserRound className="size-8" />
                ) : null}
              </div>
              <div className="flex w-full max-w-xl flex-col items-stretch gap-3">
                <div
                  {...getRootProps({
                    className: `flex min-h-28 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-5 py-4 text-center transition-colors hover:cursor-pointer ${isDragActive ? "border-primary bg-primary/5" : "bg-muted/20 hover:bg-muted/40"}`,
                  })}
                >
                  <input {...getInputProps()} />
                  <ImagePlus className="size-5 text-muted-foreground" />
                  <p className="text-sm font-medium">
                    {isDragActive ? "Solte a imagem aqui" : "Clique para escolher ou arraste uma imagem"}
                  </p>
                  <p className="text-xs text-muted-foreground">PNG, JPG ou outro formato de imagem · até 5 MB</p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {profilePhoto && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={onRemoveProfilePhoto}
                      className="hover:cursor-pointer"
                    >
                      <X className="size-4" />
                      Cancelar seleção
                    </Button>
                  )}
                  {hasSavedProfilePhoto && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsDeleteProfilePhotoDialogOpen(true)}
                      disabled={isDeletingProfilePhoto || isSavingProfilePhoto}
                      className="hover:cursor-pointer"
                    >
                      <Trash2 className="size-4" />
                      Excluir foto atual
                    </Button>
                  )}
                  {profilePhoto && (
                    <Button
                      type="button"
                      onClick={onSaveProfilePhoto}
                      disabled={isSavingProfilePhoto}
                      className="hover:cursor-pointer"
                    >
                      {isSavingProfilePhoto ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
                      Salvar foto
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b bg-muted/20">
              <CardTitle className="text-base">Informações pessoais</CardTitle>
              <CardDescription>Atualize seu nome. O e-mail não pode ser alterado.</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={onSubmitName}>
                <FieldGroup>
                  <Field>
                    <Label htmlFor="name">Nome</Label>
                    <Input
                      id="name"
                      name="name"
                      defaultValue={profile.name}
                      autoComplete="name"
                      className="h-10"
                    />
                  </Field>
                  <Field>
                    <Label htmlFor="email">E-mail</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      defaultValue={profile.email}
                      readOnly
                      tabIndex={-1}
                      className="h-10 cursor-not-allowed opacity-70"
                    />
                    <FieldDescription>O e-mail é fixo e não pode ser atualizado.</FieldDescription>
                  </Field>
                  <Button type="submit" disabled={isSavingName} className="w-full hover:cursor-pointer sm:w-auto">
                    {isSavingName ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                    Salvar alterações
                  </Button>
                </FieldGroup>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b bg-muted/20">
              <CardTitle className="text-base">Senha</CardTitle>
              <CardDescription>
                Defina uma nova senha com pelo menos 6 caracteres. Deixe os campos vazios para manter a atual.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={onSubmitPassword}>
                <FieldGroup>
                  <Field>
                    <Label htmlFor="password">Nova senha</Label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      autoComplete="new-password"
                      placeholder="********"
                      className="h-10"
                    />
                  </Field>
                  <Field>
                    <Label htmlFor="confirmPassword">Confirmar nova senha</Label>
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      autoComplete="new-password"
                      placeholder="********"
                      className="h-10"
                    />
                  </Field>
                  <Button type="submit" disabled={isSavingPassword} className="w-full hover:cursor-pointer sm:w-auto">
                    {isSavingPassword ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />}
                    Atualizar senha
                  </Button>
                </FieldGroup>
              </form>
            </CardContent>
          </Card>

          <Card className="gap-0 border-destructive/30 py-0">
            <CardHeader className="border-b bg-destructive/5 px-6 pt-5 pb-5">
              <CardTitle className="flex items-center gap-2 text-base text-destructive">
                <TriangleAlert className="size-4" />
                Zona de perigo
              </CardTitle>
              <CardDescription>
                A exclusão da sua conta é permanente e não pode ser desfeita. Você perderá o acesso a todas as organizações das quais faz parte.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-6 py-5">
              <Button
                variant="destructive"
                onClick={() => setIsDeleteDialogOpen(true)}
                className="w-full hover:cursor-pointer sm:w-auto"
              >
                <Trash2 className="size-4" />
                Excluir minha conta
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="w-[calc(100%-2rem)] overflow-hidden rounded-2xl p-0 sm:max-w-md">
          <DialogHeader className="border-b bg-destructive/5 px-6 py-5 pr-12">
            <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <TriangleAlert className="size-5" />
            </div>
            <DialogTitle className="text-lg font-semibold">Excluir conta</DialogTitle>
            <DialogDescription>
              Esta ação é permanente e não pode ser desfeita. Todos os seus dados serão removidos definitivamente.
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 py-5">
            <div className="flex items-center gap-3 rounded-lg border bg-muted/20 p-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <UserRound className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{profile?.name}</p>
                <p className="truncate text-xs text-muted-foreground">{profile?.email}</p>
              </div>
            </div>

            {deleteAccountError && (
              <div
                role="alert"
                className="mt-4 space-y-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4"
              >
                <div className="flex gap-3">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-destructive">Não foi possível excluir sua conta</p>
                    <p className="text-sm text-muted-foreground">{deleteAccountError.message}</p>
                  </div>
                </div>

                {deleteAccountError.blockedOrganizations.length > 0 && (
                  <div className="space-y-1.5 pl-7">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Organizações afetadas
                    </p>
                    <ul className="space-y-1.5">
                      {deleteAccountError.blockedOrganizations.map((organization) => (
                        <li key={organization.id} className="flex items-center justify-between gap-3 text-sm">
                          <span className="min-w-0 truncate font-medium">{organization.name}</span>

                          {organization.canManageMembers && (
                            <button
                              type="button"
                              onClick={() => onManageBlockedOrganizationMembers(organization.id)}
                              className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:cursor-pointer hover:underline"
                            >
                              Gerenciar membros
                              <ArrowRight className="size-3" />
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
          <DialogFooter className="flex-col-reverse gap-2 border-t px-6 py-4 sm:flex-row sm:justify-end">
            <Button
              onClick={() => setIsDeleteDialogOpen(false)}
              variant="outline"
              className="w-full hover:cursor-pointer sm:w-auto"
            >
              Cancelar
            </Button>
            <Button
              onClick={onConfirmDeleteAccount}
              variant="destructive"
              className="w-full hover:cursor-pointer sm:w-auto"
              disabled={isDeletingAccount}
            >
              {isDeletingAccount ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              {isDeletingAccount ? "Excluindo..." : "Excluir conta"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={isDeleteProfilePhotoDialogOpen} onOpenChange={setIsDeleteProfilePhotoDialogOpen}>
        <DialogContent className="w-[calc(100%-2rem)] overflow-hidden rounded-2xl p-0 sm:max-w-md">
          <DialogHeader className="border-b bg-destructive/5 px-6 py-5 pr-12">
            <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <TriangleAlert className="size-5" />
            </div>
            <DialogTitle className="text-lg font-semibold">Excluir foto do perfil?</DialogTitle>
            <DialogDescription>
              A foto atual será removida da sua conta. Você poderá enviar outra depois.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col-reverse gap-2 px-6 py-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDeleteProfilePhotoDialogOpen(false)}
              disabled={isDeletingProfilePhoto}
              className="w-full hover:cursor-pointer sm:w-auto"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={onConfirmDeleteProfilePhoto}
              disabled={isDeletingProfilePhoto}
              className="w-full hover:cursor-pointer sm:w-auto"
            >
              {isDeletingProfilePhoto ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              {isDeletingProfilePhoto ? "Excluindo..." : "Excluir foto"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default Profile;
