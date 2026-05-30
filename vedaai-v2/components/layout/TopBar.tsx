"use client";
import { useRouter } from "next/navigation";

interface Props {
  title?:     string;
  showBack?:  boolean;
  backHref?:  string;
  children?:  React.ReactNode;
}

export function TopBar({ title = "Assignment", showBack = false, backHref = "/assignments", children }: Props) {
  const router = useRouter();
  return (
    <header className="sticky top-0 z-20 bg-white border-b border-gray-200 h-14 px-5 flex items-center justify-between">
      {/* Left */}
      <div className="flex items-center gap-2.5">
        {showBack && (
          <button
            onClick={() => router.push(backHref)}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
              <path d="M12 15l-5-5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        )}
        <svg width="15" height="15" viewBox="0 0 20 20" fill="none" className="text-gray-400">
          <rect x="3" y="2" width="14" height="16" rx="2" stroke="currentColor" strokeWidth="1.4"/>
          <path d="M7 7h6M7 10h6M7 13h4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
        </svg>
        <span className="text-[13px] font-medium text-gray-700">{title}</span>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {children}
        <button className="relative p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
          <svg width="17" height="17" viewBox="0 0 20 20" fill="none">
            <path d="M10 2a6 6 0 016 6c0 3 .8 4 1.5 5H2.5C3.2 12 4 11 4 8a6 6 0 016-6zM8.5 17a1.5 1.5 0 003 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
          </svg>
          <span className="absolute top-[7px] right-[7px] w-1.5 h-1.5 bg-brand rounded-full ring-[1.5px] ring-white" />
        </button>
        <button className="flex items-center gap-2 pl-1 pr-2 py-1.5 hover:bg-gray-100 rounded-lg transition-colors">
          <div className="w-[26px] h-[26px] rounded-full bg-gray-200 flex items-center justify-center">
            <svg width="13" height="13" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="7" r="3.5" stroke="currentColor" strokeWidth="1.4"/>
              <path d="M2 18c0-3.5 3.5-5.5 8-5.5s8 2 8 5.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
          </div>
          <span className="text-[13px] text-gray-700">John Doe</span>
          <svg width="13" height="13" viewBox="0 0 20 20" fill="none" className="text-gray-400">
            <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>
    </header>
  );
}
