import { useState } from "react";
import {
  Avatar,
  Breadcrumbs,
  Button,
  Description,
  Label,
  ListBox,
  Popover,
} from "@heroui/react";
import { Bell, LogOut, Menu, Moon, PanelLeft, Search, Sun } from "lucide-react";
import { USER_AVATAR_IMAGES } from "../../data/userAvatarImages";
import { SearchInput } from "../molecules";

export interface BreadcrumbNode {
  label: string;
  onPress?: () => void;
}

export interface NavbarHeaderProps {
  userName?: string;
  userRole?: string;
  onSignOut?: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  isDark: boolean;
  onToggleDark: (selected: boolean) => void;
  isSidebarCollapsed?: boolean;
  onToggleSidebarCollapse?: () => void;
  onOpenMobileMenu?: () => void;
  breadcrumbs?: BreadcrumbNode[];
}

/**
 * Organism: NavbarHeader
 * Top bar dengan tombol collapse sidebar, breadcrumbs multi-level di kiri,
 * dan ikon Search, Notification Bell, Theme Toggle, serta avatar akun di kanan.
 */
export function NavbarHeader({
  userName,
  userRole,
  onSignOut,
  searchQuery,
  onSearchChange,
  isDark,
  onToggleDark,
  isSidebarCollapsed = false,
  onToggleSidebarCollapse,
  onOpenMobileMenu,
  breadcrumbs = [
    { label: "Home" },
    { label: "Design System" },
    { label: "Components" },
  ],
}: NavbarHeaderProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="flex items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        {/* Left: Collapse Toggle + Multi-level Breadcrumbs */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          {onOpenMobileMenu ? (
            <Button
              isIconOnly
              variant="ghost"
              size="sm"
              aria-label="Buka sidebar"
              className="lg:hidden"
              onPress={onOpenMobileMenu}
            >
              <Menu className="h-4 w-4" />
            </Button>
          ) : null}

          {onToggleSidebarCollapse ? (
            <Button
              isIconOnly
              variant="ghost"
              size="sm"
              aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden lg:inline-flex"
              onPress={onToggleSidebarCollapse}
            >
              <PanelLeft className="h-4 w-4 text-muted" />
            </Button>
          ) : null}

          <span className="truncate text-sm font-medium text-foreground sm:hidden">
            {breadcrumbs.at(-1)?.label}
          </span>
          <Breadcrumbs className="hidden text-xs sm:flex sm:text-sm">
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              return (
                <Breadcrumbs.Item
                  key={`${crumb.label}-${index}`}
                  onPress={!isLast ? crumb.onPress : undefined}
                  className={
                    isLast
                      ? "font-medium text-foreground"
                      : "cursor-pointer text-muted hover:text-foreground"
                  }
                >
                  {crumb.label}
                </Breadcrumbs.Item>
              );
            })}
          </Breadcrumbs>
        </div>

        {/* Right: Search Icon, Notification Bell, Theme Toggle, Account Avatar */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {isSearchOpen ? (
            <SearchInput
              className="w-48 sm:w-64"
              value={searchQuery}
              onChange={onSearchChange}
              placeholder="Cari komponen..."
              autoFocus
              onBlur={() => {
                if (!searchQuery.trim()) setIsSearchOpen(false);
              }}
            />
          ) : (
            <Button
              isIconOnly
              variant="ghost"
              size="sm"
              aria-label="Cari komponen"
              onPress={() => setIsSearchOpen(true)}
            >
              <Search className="h-4 w-4 text-muted" />
            </Button>
          )}

          <Popover>
            <Button
              isIconOnly
              variant="ghost"
              size="sm"
              aria-label="Notifikasi"
            >
              <Bell className="h-4 w-4 text-muted" />
            </Button>
            <Popover.Content className="w-64 p-3 text-xs">
              <p className="font-semibold text-foreground">Notifikasi</p>
              <p className="mt-1 text-muted">
                Semua 91 komponen HeroUI v3 &amp; Charts siap digunakan.
              </p>
            </Popover.Content>
          </Popover>

          <Button
            isIconOnly
            variant="ghost"
            size="sm"
            aria-label={isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
            onPress={() => onToggleDark(!isDark)}
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-muted" />
            ) : (
              <Moon className="h-4 w-4 text-muted" />
            )}
          </Button>

          <Popover isOpen={isAccountOpen} onOpenChange={setIsAccountOpen}>
            <Button isIconOnly variant="ghost" aria-label="Profil pengguna" className="h-9 w-9 rounded-full p-0">
              <Avatar size="sm" className="h-8 w-8">
                <Avatar.Image alt={userName ?? "Pengguna"} src={USER_AVATAR_IMAGES[userName ?? ""]} />
                <Avatar.Fallback>{userName?.slice(0, 2).toUpperCase() ?? "AN"}</Avatar.Fallback>
              </Avatar>
            </Button>
            <Popover.Content placement="bottom end" className="w-72 p-2">
              <Popover.Dialog aria-label="Menu akun" className="outline-none">
                <div className="flex items-center gap-3 px-2 py-2">
                  <Avatar size="sm" className="h-9 w-9">
                    <Avatar.Image alt={userName ?? "Pengguna"} src={USER_AVATAR_IMAGES[userName ?? ""]} />
                    <Avatar.Fallback>{userName?.slice(0, 2).toUpperCase() ?? "AN"}</Avatar.Fallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{userName ?? "Profil"}</p>
                    <p className="text-xs text-muted">{userRole ?? "Anggota tim"}</p>
                  </div>
                </div>
                <ListBox
                  aria-label="Pilihan akun"
                  selectionMode="none"
                  className="w-full"
                onAction={(key) => {
                    setIsAccountOpen(false);
                  if (key === "theme") onToggleDark(!isDark);
                  if (key === "signout") onSignOut?.();
                }}
                >
                  <ListBox.Item id="theme" textValue="Ubah tema">
                    <div className="flex h-8 items-start justify-center pt-px">
                      {isDark ? <Sun className="size-4 shrink-0 text-muted" /> : <Moon className="size-4 shrink-0 text-muted" />}
                    </div>
                    <div className="flex flex-col">
                      <Label>{isDark ? "Mode terang" : "Mode gelap"}</Label>
                      <Description>Ubah tampilan ruang kerja</Description>
                    </div>
                  </ListBox.Item>
                  <ListBox.Item id="signout" textValue="Keluar" variant="danger">
                    <div className="flex h-8 items-start justify-center pt-px">
                      <LogOut className="size-4 shrink-0 text-danger" />
                    </div>
                    <div className="flex flex-col">
                      <Label>Keluar</Label>
                      <Description>Akhiri sesi di perangkat ini</Description>
                    </div>
                  </ListBox.Item>
                </ListBox>
              </Popover.Dialog>
            </Popover.Content>
          </Popover>
        </div>
      </div>
    </header>
  );
}
