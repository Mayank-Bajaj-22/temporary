import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  X,
  Phone,
  MessageCircle,
  ChevronRight,
} from 'lucide-react';

import { useProducts } from '../../context/ProductContext';
import { siteConfig } from '../../config/site';

// Only these collections will appear in the mobile menu
const MAIN_COLLECTION_NAMES = [
  'Solid Wood',
  'Hand Painted & Resin',
  'Marble & Stone',
];

export default function MobileMenu({ isOpen, onClose }) {
  const location = useLocation();
  const { categories = [] } = useProducts();

  // Filter only the three main collections
  const mainCollections = MAIN_COLLECTION_NAMES
    .map((name) =>
      categories.find(
        (cat) =>
          cat.name?.trim().toLowerCase() === name.toLowerCase() &&
          cat.is_active !== false &&
          cat.isActive !== false
      )
    )
    .filter(Boolean);

  // Close menu when route changes
  useEffect(() => {
    onClose();
  }, [location.pathname, location.search]);

  // Lock body scroll and handle ESC key
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.body.style.overflow = 'hidden';

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Main navigation links
  const navigationLinks = [
    {
      name: 'Home',
      path: '/',
    },
    {
      name: 'All Creations',
      path: '/products',
    },
    {
      name: 'About Our Story',
      path: '/about',
    },
    {
      name: 'Contact & Custom Commissions',
      path: '/contact',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 lg:hidden">

      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#281A10]/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Mobile Drawer */}
      <div
        className="fixed inset-y-0 left-0 max-w-xs w-full bg-[#F7F5F0] border-r border-[#E8E3D9] shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation Menu"
      >

        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E8E3D9] flex items-center justify-between shrink-0">

          {/* Brand Logo */}
          <Link
            to="/"
            onClick={onClose}
            className="flex items-center gap-2 group"
          >
            <span className="font-serif text-2xl tracking-tight text-[#281A10] font-semibold">
              Buddha
              <span className="text-[#76501F] italic font-normal">
                Home
              </span>
            </span>
          </Link>

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#777166] hover:text-[#281A10] hover:bg-[#E8E3D9]/60 rounded-sm transition-colors"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-6 space-y-8">

          {/* Explore Portfolio */}
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#777166] mb-3">
              Explore Portfolio
            </p>

            <nav
              className="space-y-1"
              aria-label="Main navigation"
            >
              {navigationLinks.map((link) => {
                const isActive =
                  location.pathname === link.path;

                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={onClose}
                    aria-current={isActive ? 'page' : undefined}
                    className={`block px-3 py-2.5 text-base rounded-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#E8E3D9]/70 text-[#76501F]'
                        : 'text-[#29251F] hover:bg-[#E8E3D9]/40'
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Main Collections */}
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#777166] mb-3">
              Collections
            </p>

            <nav
              className="space-y-1"
              aria-label="Collections navigation"
            >
              {mainCollections.map((cat) => {
                const categoryPath = `/categories/${cat.slug}`;

                const isActive =
                  location.pathname === categoryPath;

                return (
                  <Link
                    key={cat.id}
                    to={categoryPath}
                    onClick={onClose}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-center justify-between px-3 py-2.5 text-sm rounded-sm transition-colors group ${
                      isActive
                        ? 'bg-[#E8E3D9]/70 text-[#76501F] font-medium'
                        : 'text-[#29251F] hover:bg-[#E8E3D9]/40'
                    }`}
                  >
                    <span>{cat.name}</span>

                    <ChevronRight
                      className={`w-4 h-4 transition-transform group-hover:translate-x-0.5 ${
                        isActive
                          ? 'text-[#76501F]'
                          : 'text-[#777166] group-hover:text-[#76501F]'
                      }`}
                    />
                  </Link>
                );
              })}

              {/* Explore All Collections */}
              <Link
                to="/products"
                onClick={onClose}
                className="flex items-center gap-2 px-3 pt-4 pb-2 text-sm font-medium text-[#76501F] hover:text-[#281A10] transition-colors group"
              >
                <span>Explore All Collections</span>

                <span
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </nav>
          </div>
        </div>

        {/* Footer Contact Actions */}
        <div className="p-6 border-t border-[#E8E3D9] bg-white space-y-3 shrink-0">

          <p className="text-xs text-[#777166] leading-relaxed">
            Have an enquiry or bespoke woodwork commission?
          </p>

          {/* WhatsApp Button */}
          {siteConfig.whatsappNumber && (
            <a
              href={`https://wa.me/${siteConfig.whatsappNumber.replace(
                /[^0-9]/g,
                ''
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-[#76501F] text-white text-xs font-semibold tracking-wider uppercase rounded-sm hover:bg-[#281A10] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />

              <span>WhatsApp Us</span>
            </a>
          )}

          {/* Phone Button */}
          {siteConfig.contactPhone && (
            <a
              href={`tel:${siteConfig.contactPhone.replace(
                /[^0-9+]/g,
                ''
              )}`}
              className="flex items-center justify-center gap-2 w-full py-2.5 px-4 border border-[#E8E3D9] text-[#29251F] text-xs font-medium rounded-sm hover:border-[#76501F] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#76501F]" />

              <span>{siteConfig.contactPhone}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}