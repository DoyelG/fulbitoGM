import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import AppBootstrap from "./shared/AppBootstrap"
import AuthProvider from "./shared/AuthProvider"
import AuthGate from "./shared/AuthGate"
import ActiveTournamentGate from "./shared/ActiveTournamentGate"
import NavBar from "./NavBar"
import SiteHeader from "./SiteHeader"
import LinkPlayerModal from "@/components/LinkPlayerModal"
import I18nProvider from "@/components/I18nProvider"
import { getServerI18n } from "@/lib/i18n/server"

const inter = Inter({ subsets: ["latin"] })

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n()

  return {
    title: "FulbitoApp",
    description: t('Gestiona el fútbol de tu organización'),
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { locale } = await getServerI18n()

  return (
    <html lang={locale}>
      <body className={inter.className}>
        <I18nProvider locale={locale}>
          <AuthProvider>
            <div className="min-h-screen bg-gray-50">
              <SiteHeader>
                <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4">
                  <div className="flex items-center">
                    <NavBar />
                  </div>
                </div>
              </SiteHeader>
              <main>
                <AuthGate>
                  <ActiveTournamentGate>{children}</ActiveTournamentGate>
                </AuthGate>
              </main>
              <AppBootstrap />
              <LinkPlayerModal />
            </div>
          </AuthProvider>
        </I18nProvider>
      </body>
    </html>
  )
}
