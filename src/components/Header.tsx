'use client'

import Link from 'next/link'
import Image from 'next/image'
import {
  Popover,
  PopoverButton,
  PopoverBackdrop,
  PopoverPanel,
  Menu,
  MenuButton,
  MenuItems,
  MenuItem,
} from '@headlessui/react'
import { ChevronDownIcon } from '@heroicons/react/20/solid'
import clsx from 'clsx'

function MobileNavLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <PopoverButton as={Link} href={href} className="block w-full p-2 text-white">
      {children}
    </PopoverButton>
  )
}

function MobileNavIcon({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className="h-3.5 w-3.5 overflow-visible stroke-white"
      fill="none"
      strokeWidth={2}
      strokeLinecap="round"
    >
      <path
        d="M0 1H14M0 7H14M0 13H14"
        className={clsx(
          'origin-center transition',
          open && 'scale-90 opacity-0',
        )}
      />
      <path
        d="M2 2L12 12M12 2L2 12"
        className={clsx(
          'origin-center transition',
          !open && 'scale-90 opacity-0',
        )}
      />
    </svg>
  )
}

function MobileNavigation() {
  return (
    <Popover>
      <PopoverButton
        className="relative z-10 flex h-8 w-8 items-center justify-center focus:not-data-focus:outline-hidden"
        aria-label="Toggle Navigation"
      >
        {({ open }) => <MobileNavIcon open={open} />}
      </PopoverButton>
      <PopoverBackdrop
        transition
        className="fixed inset-0 bg-slate-900/50 duration-150 data-closed:opacity-0 data-enter:ease-out data-leave:ease-in"
      />
      <PopoverPanel
        transition
        className="absolute inset-x-0 top-full mt-4 flex origin-top flex-col rounded-2xl bg-[#12141d] p-4 text-lg tracking-tight text-white shadow-xl ring-1 ring-white/10 data-closed:scale-95 data-closed:opacity-0 data-enter:duration-150 data-enter:ease-out data-leave:duration-100 data-leave:ease-in"
      >
        <MobileNavLink href="/">Home</MobileNavLink>
        <hr className="m-2 border-white/20" />
        <p className="px-2 py-1 text-sm text-gray-400">Company</p>
        <MobileNavLink href="/about">About</MobileNavLink>
        <MobileNavLink href="/careers">Careers</MobileNavLink>
        <MobileNavLink href="/blog">Blog</MobileNavLink>
        <hr className="m-2 border-white/20" />
        <p className="px-2 py-1 text-sm text-gray-400">Services</p>
        <MobileNavLink href="/pressure-washing">Pressure Washing</MobileNavLink>
        <MobileNavLink href="/commercial-window-cleaning">Commercial Window Cleaning</MobileNavLink>
        <MobileNavLink href="/residential-window-cleaning">Residential Window Cleaning</MobileNavLink>
        <MobileNavLink href="/gutter-cleaning">Gutter Cleaning</MobileNavLink>
        <MobileNavLink href="/ac-vent-cleaning">AC Vent Cleaning</MobileNavLink>
        <hr className="m-2 border-white/20" />
        <MobileNavLink href="/reviews">Reviews</MobileNavLink>
      </PopoverPanel>
    </Popover>
  )
}

function NavDropdown({
  label,
  items,
}: {
  label: string
  items: { href: string; label: string }[]
}) {
  return (
    <Menu as="div" className="relative">
      <MenuButton className="flex items-center gap-1 text-sm font-medium text-white transition hover:text-gray-300">
        {label}
        <ChevronDownIcon className="h-4 w-4" aria-hidden="true" />
      </MenuButton>
      <MenuItems
        transition
        className="absolute left-0 top-full z-50 mt-2 w-56 origin-top-left rounded-lg bg-[#1e2028] py-2 shadow-lg ring-1 ring-white/10 transition data-closed:scale-95 data-closed:opacity-0 data-enter:duration-150 data-enter:ease-out data-leave:duration-100 data-leave:ease-in"
      >
        {items.map((item) => (
          <MenuItem key={item.href}>
            <Link
              href={item.href}
              className="block px-4 py-2 text-sm text-white transition hover:bg-white/10"
            >
              {item.label}
            </Link>
          </MenuItem>
        ))}
      </MenuItems>
    </Menu>
  )
}

const companyLinks = [
  { href: '/about', label: 'About' },
  { href: '/careers', label: 'Careers' },
  { href: '/blog', label: 'Blog' },
]

const servicesLinks = [
  { href: '/pressure-washing', label: 'Pressure Washing' },
  { href: '/commercial-window-cleaning', label: 'Commercial Window Cleaning' },
  { href: '/residential-window-cleaning', label: 'Residential Window Cleaning' },
  { href: '/gutter-cleaning', label: 'Gutter Cleaning' },
  { href: '/ac-vent-cleaning', label: 'AC Vent Cleaning' },
]

export function Header() {
  return (
    <header className="sticky top-0 left-0 right-0 z-[1000] bg-[#12141d] px-[5%]">
      <div className="mx-auto max-w-7xl">
        <nav className="relative flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" aria-label="Home" className="flex-shrink-0">
            <Image
              src="https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b88ce20996f4161ab5f6f1_glide-logo.svg"
              alt="Glide Logo"
              width={100}
              height={32}
              className="h-8 w-auto"
              priority
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-x-8 md:flex">
            <Link
              href="/"
              className="text-sm font-medium text-white transition hover:text-gray-300"
            >
              Home
            </Link>
            <NavDropdown label="Company" items={companyLinks} />
            <NavDropdown label="Services" items={servicesLinks} />
            <Link
              href="/reviews"
              className="text-sm font-medium text-white transition hover:text-gray-300"
            >
              Reviews
            </Link>
          </div>

          {/* Phone CTA & Mobile Menu */}
          <div className="flex items-center gap-x-4">
            <Link
              href="tel:3853833132"
              className="flex items-center gap-2 rounded-full bg-transparent px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
            >
              <Image
                src="https://cdn.prod.website-files.com/63a2421f0a677e57265c643e/65b8877f37777e39a604e350_phone-icon.svg"
                alt="Phone icon"
                width={20}
                height={20}
                className="h-5 w-5"
              />
              <span className="hidden sm:inline">(385) 383-3132</span>
            </Link>
            <div className="md:hidden">
              <MobileNavigation />
            </div>
          </div>
        </nav>
      </div>
    </header>
  )
}
