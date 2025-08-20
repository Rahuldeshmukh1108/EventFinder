"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { User, Settings, LogOut, LayoutDashboard, Shield, Users, Heart } from "lucide-react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth"

export function UserProfileDropdown() {
  const { user, logout } = useAuth()
  const router = useRouter()

  const handleLogout = async () => {
    await logout()
    router.push("/")
  }

  const handleEditProfile = () => {
    router.push("/dashboard?tab=profile")
  }

  const handleDashboard = () => {
    if (user?.email === "admin123@gmail.com" || user?.role === "admin") {
      router.push("/admin")
    } else if (user?.role === "organizer") {
      router.push("/organizer")
    } else {
      router.push("/dashboard")
    }
  }

  const handleWishlist = () => {
    router.push("/wishlist")
  }

  if (!user) {
    return null
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.profileImage || "/placeholder.svg"} alt={user.name} />
            <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user.name}</p>
            <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleDashboard}>
          {user.email === "admin123@gmail.com" || user.role === "admin" ? (
            <Shield className="mr-2 h-4 w-4" />
          ) : user.role === "organizer" ? (
            <Users className="mr-2 h-4 w-4" />
          ) : (
            <LayoutDashboard className="mr-2 h-4 w-4" />
          )}
          <span>
            {user.email === "admin123@gmail.com" || user.role === "admin"
              ? "Admin Dashboard"
              : user.role === "organizer"
                ? "Organizer Dashboard"
                : "Dashboard"}
          </span>
        </DropdownMenuItem>
        {user.role === "user" && (
          <DropdownMenuItem onClick={handleWishlist}>
            <Heart className="mr-2 h-4 w-4" />
            <span>My Wishlist</span>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={handleEditProfile}>
          <User className="mr-2 h-4 w-4" />
          <span>Edit Profile</span>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Settings className="mr-2 h-4 w-4" />
          <span>Settings</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
