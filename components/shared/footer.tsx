import { Mail, Globe, Share2 } from 'lucide-react'
import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-foreground text-background pt-12 pb-8 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Section */}
          <div>
            <h3 className="text-2xl font-bold mb-4">GearUp</h3>
            <p className="text-white/90 text-sm leading-relaxed">
              Premium equipment rental for every terrain. From the mountains to the sea, we&apos;ve got you covered with professional-grade gear.
            </p>
            <div className="flex gap-4 mt-6">
              <button className="text-white/90 hover:text-muted-foreground  rounded-full p-2 bg-popover/10">
                <Globe size={20} />
              </button>
              <button className="text-white/90 hover:text-muted-foreground transition-colors rounded-full p-2 bg-popover/10">
                <Share2 size={20} />
              </button>
              <button className="text-white/90 hover:text-muted-foreground transition-colors rounded-full p-2 bg-popover/10">
                <Mail size={20} />
              </button>
            </div>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="font-bold text-lg mb-4">COMPANY</h4>
            <ul className="space-y-3 text-muted-foreground text-sm">
              <li>
                <Link href="#" className="hover:text-muted-foreground text-white/90">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-muted-foreground text-white/90">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-muted-foreground text-white/90">
                  Sustainability
                </Link>
              </li>
            </ul>
          </div>

          {/* Guides */}
          <div>
            <h4 className="font-bold text-lg mb-4">GUIDES</h4>
            <ul className="space-y-3 text-muted-foreground text-sm">
              <li>
                <Link href="#" className="hover:text-muted-foreground text-white/90">
                  Safety Guide
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-muted-foreground text-white/90">
                  Rental Policy
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-muted-foreground text-white/90">
                  Equipment Care
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-bold text-lg mb-4">LEGAL</h4>
            <ul className="space-y-3 text-muted-foreground text-sm">
              <li>
                <Link href="#" className="hover:text-muted-foreground text-white/90">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-muted-foreground text-white/90">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="border-t border-border pt-8">
          <p className="text-center text-white/90 text-sm">
            © 2026 GearUp. Ready for action.
          </p>
        </div>
      </div>
    </footer>
  )
}
