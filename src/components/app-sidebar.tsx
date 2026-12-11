"use client";

import { useEffect, useState } from "react";

import { NavProjects } from "@/components/nav-projects";
import { NavUser } from "@/components/nav-user";
import { OrganizationSwitcher } from "@/components/organization-switcher";
import { CreateProjectModal } from "@/components/create-project";
import { ListProjects } from "@/components/list-projects";
import { useProjects } from "@/components/use-projects";
import { useShallow } from "zustand/react/shallow";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarRail,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { LayoutGrid, Users, MessageCircle, AppWindow } from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { getProfilePhoto } from "@/api/profile";
import { useLocation } from "react-router";

const organizationMenuItems = [
  {
    name: "Visão geral",
    url: "/overview",
    icon: (
      <LayoutGrid />
    ),
  },
  {
    name: "Feedbacks",
    url: "/feedbacks",
    icon: (
      <MessageCircle />
    ),
  },
  {
    name: "Membros",
    url: "/members",
    icon: (
      <Users />
    ),
  },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [isCreateProjectModalOpen, setIsCreateProjectModalOpen] = useState(false);
  const [isProjectsOpen, setIsProjectsOpen] = useState(false);
  const { projects: organizationProjects, fetchProjects } = useProjects();
  const { user: storeUser, selectedOrganization } = useAuthStore(
      useShallow((state) => ({
        user: state.user,
        selectedOrganization: state.selectedOrganization,
      })),
    );
  const location = useLocation();
  const setProfilePhoto = useAuthStore((state) => state.setProfilePhoto);

  useEffect(() => {
    if (!storeUser?.id) return;

    let isCurrent = true;

    getProfilePhoto()
      .then((photo) => {
        if (isCurrent) {
          setProfilePhoto(photo.fileKey, photo.signedUrl);
        }
      })
      .catch(() => undefined);

    return () => {
      isCurrent = false;
    };
  }, [storeUser?.id, setProfilePhoto]);

  const isAdmin = selectedOrganization?.role === "ADMIN";
  const navItems = organizationMenuItems.filter((item) => item.name !== "Membros" || isAdmin);

  const user = storeUser ? { name: storeUser.name ?? "", email: storeUser.email, avatar: storeUser.avatar ?? "" } : { name: "", email: "", avatar: "" };

  const handleProjectsClick = () => {
    setIsProjectsOpen(!isProjectsOpen);
  };

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <OrganizationSwitcher />
      </SidebarHeader>
      <SidebarContent>
        <NavProjects organizationMenuItems={navItems} activeUrl={location.pathname} />
        <SidebarGroup className="group-data-[collapsible=icon]:hidden hover:cursor-pointer">
          <SidebarGroupLabel>Projetos</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={handleProjectsClick} className="hover:cursor-pointer">
                <AppWindow />
                <span>Projetos</span>
              </SidebarMenuButton>
              {isProjectsOpen && (
                <ListProjects
                  projects={organizationProjects}
                  onNewProjectClick={() => {
                    setIsCreateProjectModalOpen(true);
                  }}
                />
              )}
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <CreateProjectModal
          isModalOpen={isCreateProjectModalOpen}
          onOpenModalChange={setIsCreateProjectModalOpen}
          onProjectCreated={() => {
            fetchProjects();
          }}
        />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
