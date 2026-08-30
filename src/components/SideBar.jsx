import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { authService } from "../services/auth";
import logoKecil from "../assets/logokecil.png";

export default function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const location = useLocation();

  const userData = JSON.parse(localStorage.getItem("user_data") || "{}");
  const userRoles = JSON.parse(localStorage.getItem("user_roles") || "[]");
  const photoUrl = userData.photo
    ? `http://127.0.0.1:8000/storage/${userData.photo}`
    : null;

  const handleLogout = async () => {
    if (window.confirm("Are you sure you want to logout?")) {
      await authService.logout();
    }
  };

  const mainItems = [
    {
      to: "/dashboard",
      label: "Dashboard",
      icon: (
        <svg
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          className="w-4 h-4"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      ),
    },

    {
      to: "/spk-managers",
      label: "SPK Managers",
      icon: (
        <svg
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          className="w-4 h-4"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      ),
    },
    {
      to: "/spk-pendings",
      label: "SPK Pendings",
      icon: (
        <svg
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          className="w-4 h-4"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
    {
      to: "/spk-releaseds",
      label: "SPK Release DADS",
      icon: (
        <svg
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          className="w-4 h-4"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },

    {
      to: "/spk-closeds",
      label: "SPK Closed DADS",
      icon: (
        <svg
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          className="w-4 h-4"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },

    {
      to: "/spk-byba",
      label: "SPK BY BA DADS",
      icon: (
        <svg
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          className="w-4 h-4"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },

    {
      to: "/spk-releasedsyofc",
      label: "SPK Release YOFC",
      icon: (
        <svg
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          className="w-4 h-4"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },

    {
      to: "/Preorder",
      label: "Preorder",
      icon: (
        <svg
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          className="w-4 h-4"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
  ];

  const settingsItems = [
    { to: "/Aow", label: "Area of Working" },
    { to: "/Tow", label: "Type of Working" },
    { to: "/Project", label: "Projects" },
    { to: "/Company", label: "Companies" },
    { to: "/Foreman", label: "Foreman" },
    { to: "/City", label: "Cities" },
    { to: "/Manager", label: "Manager" },
    { to: "/Status", label: "Status" },
    { to: "/Release", label: "Release" },
    { to: "/Note", label: "Note" },
    { to: "/Unit", label: "Unit" },
    { to: "/Sow", label: "SOW" },
  ];

  const isSettingActive = settingsItems.some(
    (item) => location.pathname === item.to,
  );

  return (
    <motion.div
      animate={{ width: isCollapsed ? 72 : 260 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      className="relative h-screen flex flex-col flex-shrink-0 overflow-hidden"
      style={{ background: "#111111", borderRight: "1px solid #1e1e1e" }}
    >
      {/* Toggle Button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-12 w-6 h-6 rounded-full flex items-center justify-center z-50 transition-all hover:scale-110"
        style={{
          background: "#1a1a1a",
          border: "1px solid #333",
          color: "#666",
        }}
      >
        <motion.svg
          animate={{ rotate: isCollapsed ? 180 : 0 }}
          className="w-3 h-3"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.5}
            d="M15 19l-7-7 7-7"
          />
        </motion.svg>
      </button>

      {/* Logo */}
      <div
        className="flex items-center gap-3 px-5 py-6 flex-shrink-0"
        style={{ borderBottom: "1px solid #1e1e1e", minHeight: 76 }}
      >
        <img
          src={logoKecil}
          alt="Logo"
          className="w-8 h-8 object-contain flex-shrink-0"
        />
        <AnimatePresence>
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.15 }}
              className="whitespace-nowrap overflow-hidden"
            >
              <span
                className="text-lg font-black tracking-tight"
                style={{ color: "#cc3333" }}
              >
                DADS
              </span>
              <span className="text-lg font-black tracking-tight text-white">
                {" "}
                PROC
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav
        className="flex-1 px-3 py-4 overflow-y-auto overflow-x-hidden space-y-0.5"
        style={{ scrollbarWidth: "thin", scrollbarColor: "#333 transparent" }}
      >
        {/* Section Label */}
        <AnimatePresence>
          {!isCollapsed && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-[10px] font-bold uppercase tracking-widest px-2 pb-2 pt-1"
              style={{ color: "#444" }}
            >
              Main
            </motion.p>
          )}
        </AnimatePresence>

        {mainItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            title={isCollapsed ? item.label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all duration-150 font-semibold text-[13px] group relative
              ${isActive ? "text-[#e04444]" : "text-[#666] hover:text-[#ccc]"}`
            }
            style={({ isActive }) => ({
              background: isActive ? "#1e0a0a" : "transparent",
            })}
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex-shrink-0 ${isActive ? "text-[#e04444]" : "text-[#555] group-hover:text-[#aaa]"}`}
                >
                  {item.icon}
                </span>
                <AnimatePresence>
                  {!isCollapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="whitespace-nowrap flex-1"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </>
            )}
          </NavLink>
        ))}

        {/* Divider */}
        <div className="my-3" style={{ height: 1, background: "#1e1e1e" }} />

        {/* Settings */}
        <AnimatePresence>
          {!isCollapsed && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-[10px] font-bold uppercase tracking-widest px-2 pb-2"
              style={{ color: "#444" }}
            >
              Configuration
            </motion.p>
          )}
        </AnimatePresence>

        <button
          onClick={() => {
            if (isCollapsed) setIsCollapsed(false);
            setIsSettingsOpen((v) => !v);
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all duration-150 font-semibold text-[13px]"
          style={{ color: isSettingActive ? "#e04444" : "#666" }}
          onMouseEnter={(e) => {
            if (!isSettingActive) e.currentTarget.style.color = "#ccc";
            e.currentTarget.style.background = "#1c1c1c";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = isSettingActive ? "#e04444" : "#666";
            e.currentTarget.style.background = "transparent";
          }}
        >
          <svg
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            className="w-4 h-4 flex-shrink-0"
            style={{ color: "#555" }}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 text-left whitespace-nowrap"
              >
                Procurement Settings
              </motion.span>
            )}
          </AnimatePresence>
          {!isCollapsed && (
            <motion.svg
              animate={{ rotate: isSettingsOpen ? 90 : 0 }}
              className="w-3.5 h-3.5 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              style={{ color: "#444" }}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </motion.svg>
          )}
        </button>

        <AnimatePresence>
          {isSettingsOpen && !isCollapsed && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden ml-4 pl-3"
              style={{ borderLeft: "1px solid #222" }}
            >
              {settingsItems.map((sub) => (
                <NavLink
                  key={sub.to}
                  to={sub.to}
                  className={({ isActive }) =>
                    `block px-3 py-1.5 rounded-lg text-xs font-semibold transition-all mb-0.5 whitespace-nowrap
                    ${isActive ? "text-[#e04444]" : "text-[#555] hover:text-[#aaa]"}`
                  }
                  style={({ isActive }) => ({
                    background: isActive ? "#1e0a0a" : "transparent",
                  })}
                >
                  {sub.label}
                </NavLink>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Bottom */}
      <div
        className="flex-shrink-0 p-3"
        style={{ borderTop: "1px solid #1e1e1e" }}
      >
        {/* User Card */}
        <div
          className="flex items-center gap-2.5 p-2.5 rounded-xl mb-2 overflow-hidden cursor-pointer transition-all"
          style={{ background: "#161616", border: "1px solid #222" }}
        >
          <div
            className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center font-black text-xs text-white overflow-hidden"
            style={{ background: "#8B3232" }}
          >
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={userData.name}
                className="w-full h-full object-cover"
              />
            ) : (
              userData.name?.charAt(0).toUpperCase() || "?"
            )}
          </div>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="overflow-hidden min-w-0"
              >
                <p
                  className="text-xs font-bold truncate"
                  style={{ color: "#ddd" }}
                >
                  {userData.name || "User"}
                </p>
                <div className="flex gap-1 mt-0.5 flex-wrap">
                  {userRoles.map((role, i) => (
                    <span
                      key={i}
                      className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded"
                      style={{ background: "#2a0f0f", color: "#e04444" }}
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all overflow-hidden"
          style={{
            background: "transparent",
            border: "1px solid #222",
            color: "#555",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#1e0a0a";
            e.currentTarget.style.borderColor = "#4a1515";
            e.currentTarget.style.color = "#e04444";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.borderColor = "#222";
            e.currentTarget.style.color = "#555";
          }}
        >
          <svg
            className="w-3.5 h-3.5 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="whitespace-nowrap"
              >
                Sign Out
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        <AnimatePresence>
          {!isCollapsed && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center text-[10px] font-black mt-2.5 tracking-widest"
              style={{ color: "#2e2e2e" }}
            >
              VERSION 1.0
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
