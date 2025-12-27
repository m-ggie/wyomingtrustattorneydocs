'use client';

import { useState } from 'react';
import { 
  FileText, 
  Database, 
  Layout, 
  ClipboardList, 
  Mail, 
  Code,
  ChevronRight,
  Menu,
  X,
  Mountain
} from 'lucide-react';

interface SidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const navItems = [
  { id: 'overview', label: 'Overview', icon: FileText },
  { id: 'prd', label: 'Product Requirements', icon: ClipboardList },
  { id: 'architecture', label: 'Technical Architecture', icon: Layout },
  { id: 'database', label: 'Database Schema', icon: Database },
  { id: 'screens', label: 'Screen Specifications', icon: Layout },
  { id: 'questionnaires', label: 'Questionnaire Specs', icon: ClipboardList },
  { id: 'emails', label: 'Email Templates', icon: Mail },
  { id: 'prompt', label: 'Development Prompt', icon: Code },
];

export default function Sidebar({ activeSection, onSectionChange }: SidebarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-wta-blue text-white rounded-lg shadow-lg"
      >
        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-72 bg-white border-r border-wta-lavender z-40
          transform transition-transform duration-300 ease-in-out
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `}
      >
        {/* Logo/Header */}
        <div className="p-6 border-b border-wta-lavender">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-wta-blue rounded-lg flex items-center justify-center">
              <Mountain className="text-white" size={24} />
            </div>
            <div>
              <h1 className="font-serif text-lg text-wta-black leading-tight">
                Wyoming Trust
              </h1>
              <p className="text-xs text-wta-mauve tracking-wide uppercase">
                Portal Documentation
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              
              return (
                <li key={item.id}>
                  <button
                    onClick={() => {
                      onSectionChange(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`
                      w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left
                      transition-all duration-200
                      ${isActive 
                        ? 'bg-wta-blue/10 text-wta-blue font-semibold border-r-4 border-wta-blue -mr-4 pr-8' 
                        : 'text-wta-black hover:bg-wta-lavender/50'
                      }
                    `}
                  >
                    <Icon size={18} className={isActive ? 'text-wta-blue' : 'text-wta-mauve'} />
                    <span className="flex-1">{item.label}</span>
                    {isActive && <ChevronRight size={16} className="text-wta-blue" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-wta-lavender">
          <div className="text-xs text-wta-mauve text-center">
            <p>Version 1.0</p>
            <p className="mt-1">December 2025</p>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </>
  );
}
