"use client"

import Link from "next/link";
import {
  Book,
  Building2,
  Home,
  SquareGanttChart,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader, SidebarFooter
} from "~/components/ui/sidebar";
import { useFlags } from "@flags-gg/react-library";
import { useUser } from "@clerk/nextjs";
import Image from "next/image";
import ProjectTree from "./project-tree";

export default function Standard() {
  const {is} = useFlags();
  const {user} = useUser();

  if (!user) {
    return null
  }

  return (
    <Sidebar>
      <SidebarHeader>
        <Link href={"/"} className={"mx-auto"}>
          <Image src={"/logo512.png"} alt={"Flags.gg"} width={96} height={96} className={"size-12"} />
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link href={"/"}>
                    <Home className={"size-5"} />
                    <span>Home</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link href={"/projects"}>
                    <SquareGanttChart className={"size-5"} />
                    <span>Projects</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {is("show company")?.enabled() && (
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href={"/company"}>
                      <Building2 className={"size-5"} />
                      <span>Company</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
              {is("docs")?.enabled() && (
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <a href={"https://docs.flags.gg"} target={"_blank"} rel={"noreferrer"}>
                      <Book className={"size-5"} />
                      <span>Docs</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <ProjectTree />
      </SidebarContent>
      <SidebarFooter />
    </Sidebar>
  )
}
