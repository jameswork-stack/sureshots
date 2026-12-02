import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import "../styles/navbar.css";
import logo from "../images/logo.jpg";

export default function Navbar() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [isRoleLoading, setIsRoleLoading] = useState(true);

  useEffect(() => {
    let requestId = 0;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      const currentRequestId = ++requestId;
      setIsRoleLoading(true);

      if (!user) {
        setUserRole(null);
        setIsRoleLoading(false);
        return;
      }

      try {
        const userSnapshot = await getDoc(doc(db, "users", user.uid));
        if (currentRequestId !== requestId) return;

        const role = userSnapshot.exists() ? userSnapshot.data().role : null;
        setUserRole(typeof role === "string" ? role.trim().toLowerCase() : null);
      } catch (error) {
        if (currentRequestId !== requestId) return;
        console.error("Error loading account role:", error);
        setUserRole(null);
      } finally {
        if (currentRequestId === requestId) setIsRoleLoading(false);
      }
    });

    return () => {
      requestId += 1;
      unsubscribe();
    };
  }, []);

  const closeMenu = () => setIsMenuOpen(false);
  const canSeeManagementLinks = !isRoleLoading && userRole === "admin";

  const handleLogout = async () => {
    try {
      await signOut(auth);
      closeMenu();
      navigate("/");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <aside className={`sidebar${isMenuOpen ? " menu-open" : ""}`}>

      <div className="sidebar-logo">
        <div className="wrapper">
          <img className="nav-logo" src={logo} alt="SureShots" />
        </div>
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMenuOpen}
          aria-controls="primary-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <nav className="sidebar-nav" id="primary-navigation" aria-label="Primary navigation">
        <div className="nav-section">
          <p className="nav-section-label">Operations</p>
          <NavLink
            to="/dashboard"
            onClick={closeMenu}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/bookings"
            onClick={closeMenu}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Booking Management
          </NavLink>
          <NavLink
            to="/sold-management"
            onClick={closeMenu}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Point of Sale
          </NavLink>
        </div>

        {canSeeManagementLinks && (
          <div className="nav-section">
            <p className="nav-section-label">Inventory</p>
            <NavLink
              to="/product"
              onClick={closeMenu}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              Product
            </NavLink>

            <NavLink
              to="/package-management"
              onClick={closeMenu}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              Package Management
            </NavLink>

            <NavLink
              to="/ammunition-management"
              onClick={closeMenu}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              Ammunition Management
            </NavLink>
          </div>
        )}

        <div className="nav-section">
          <p className="nav-section-label">People &amp; Records</p>
          <NavLink
            to="/members"
            onClick={closeMenu}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Members
          </NavLink>
          <NavLink
            to="/booking-history"
            onClick={closeMenu}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Booking History
          </NavLink>
          <NavLink
            to="/attendance"
            onClick={closeMenu}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Attendance
          </NavLink>
        </div>
      </nav>

      <div className="sidebar-bottom">
        <button
          className="logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>

      </div>
      <div className="software-info">
        <p>RJ SYSTEM SOLUTIONS</p>
      </div>

    </aside>
  );
}