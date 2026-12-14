"use client"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem
} from "~/components/ui/sidebar";
import Link from "next/link";
import { HousePlus, Home, Book } from "lucide-react";
import { useFlags } from "@flags-gg/react-library";
import { useUser } from "@clerk/nextjs";
import Image from "next/image";

export default function Onboarding() {
  const {is} = useFlags();
  const {user} = useUser();

  return(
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
              {user && (
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href={"/onboarding"}>
                      <HousePlus className={"size-5"} />
                      <span>Onboarding</span>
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
      </SidebarContent>
    </Sidebar>
  );
}
