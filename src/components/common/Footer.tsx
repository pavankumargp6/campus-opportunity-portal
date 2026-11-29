import Link from "next/link";
import { GraduationCap, Mail, Heart, Link2, Globe, Code } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
      <div className="container-main py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 text-xl font-bold text-primary-600 dark:text-primary-400 mb-4">
              <GraduationCap className="w-7 h-7" />
              <span>Campus Opportunities</span>
            </Link>
            <p className="text-gray-600 dark:text-gray-400 max-w-md mb-6">
              One platform to discover, filter, track, and get reminded about hackathons, coding contests,
              internships, workshops, scholarships, and technical events.
            </p>
            <div className="flex items-center gap-6">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors" aria-label="GitHub">
                <Code className="w-5 h-5" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors" aria-label="Twitter">
                <Globe className="w-5 h-5" />
              </a>
              <a href="mailto:hello@campus-opportunities.dev" className="text-gray-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors" aria-label="Email">
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-4">For Students</h4>
            <ul className="space-y-2">
              <li><Link href="/browse" className="text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Browse Opportunities</Link></li>
              <li><Link href="/for-you" className="text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Personalized Feed</Link></li>
              <li><Link href="/dashboard" className="text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">My Dashboard</Link></li>
              <li><Link href="/onboarding" className="text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Set Preferences</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-4">For Organizers</h4>
            <ul className="space-y-2">
              <li><Link href="/admin/post" className="text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Post Opportunity</Link></li>
              <li><Link href="/admin" className="text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Review Queue</Link></li>
              <li><Link href="/admin/sources" className="text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Source Management</Link></li>
              <li><Link href="/admin/analytics" className="text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Analytics</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-gray-200 dark:border-gray-700">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              © {currentYear} Campus Opportunity Portal. Built with Next.js, TypeScript, and Tailwind CSS.
            </p>
            <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
              <Link href="/privacy" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Terms of Service</Link>
              <Link href="/contact" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Contact</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}