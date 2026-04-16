import Navigation from "@/components/navigation";
import { AuthProvider } from "@/components/auth-provider";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <div className="flex min-h-screen lg:h-screen lg:overflow-hidden">
        <Navigation />
        <main className="flex-1 overflow-y-auto px-6 py-6 lg:px-10">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </AuthProvider>
  );
}
