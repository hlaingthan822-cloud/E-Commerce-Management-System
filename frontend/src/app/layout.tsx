import Link from "next/link";
import {
  LayoutDashboard,
  Tag,
  Folder,
  ShoppingCart,
  Users,
  UserCircle,
} from "lucide-react";
import "./globals.css";

export const metadata = {
  title: "ShopSphere Admin",
  description: "E-Commerce Management Dashboard",
};

const menu = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Products", href: "/products", icon: Tag },
  { name: "Categories", href: "/categories", icon: Folder },
  { name: "Orders", href: "/orders", icon: ShoppingCart },
  { name: "Customers", href: "/customers", icon: Users },
];

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-[#edf0f5] text-gray-900">
        <header className="fixed top-0 z-50 flex h-[70px] w-full items-center justify-between border-b bg-white px-6 md:px-10">
          <h1 className="text-2xl font-bold tracking-tight text-[#8271a5]">
            ShopSphere
          </h1>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">My Shop</span>
            <UserCircle size={34} className="text-[#aaa3bd]" />
          </div>
        </header>

        <div className="flex">
          <aside className="fixed bottom-0 left-0 top-[70px] z-40 w-[140px] border-r bg-white p-3">
            <nav className="space-y-2 pt-3">
              {menu.map(({ name, href, icon: Icon }) => (
                <Link
                  key={name}
                  href={href}
                  className="flex flex-col items-center gap-2 rounded-xl px-2 py-3 text-sm text-gray-600 transition hover:bg-[#eee9f7] hover:text-[#8271a5]"
                >
                  <Icon size={23} />
                  <span>{name}</span>
                </Link>
              ))}
            </nav>
          </aside>

          <main className="ml-[140px] mt-[70px] min-h-[calc(100vh-70px)] w-[calc(100%-140px)] p-5 md:p-8">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
