import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import "../styles/navbar.css";
import logo from "../images/logo.jpg";
import {
  grantInventoryAccess,
  INVENTORY_ACCESS_EVENT,
  INVENTORY_ACCESS_KEY,
  INVENTORY_PIN,
  isInventoryPath,
} from "../utils/inventoryAccess";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [isRoleLoading, setIsRoleLoading] = useState(true);
  const [inventoryAccessGrantedAt, setInventoryAccessGrantedAt] = useState(null);
  const [isInventoryPromptOpen, setIsInventoryPromptOpen] = useState(false);
  const [inventoryPromptOpenedAt, setInventoryPromptOpenedAt] = useState(null);
  const [inventoryPin, setInventoryPin] = useState("");
  const [inventoryPinError, setInventoryPinError] = useState("");
  const isInventoryPromptVisible =
    isInventoryPromptOpen && inventoryPromptOpenedAt === location.pathname;
  const hasInventoryAccess =
    sessionStorage.getItem(INVENTORY_ACCESS_KEY) === "true" &&
    (isInventoryPath(location.pathname) ||
      inventoryAccessGrantedAt === location.pathname);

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

  useEffect(() => {
    const handleInventoryAccessGranted = () =>
      setInventoryAccessGrantedAt(location.pathname);
    window.addEventListener(INVENTORY_ACCESS_EVENT, handleInventoryAccessGranted);

    return () => {
      window.removeEventListener(
        INVENTORY_ACCESS_EVENT,
        handleInventoryAccessGranted
      );
    };
  }, [location.pathname]);

  useEffect(() => {
    if (isInventoryPath(location.pathname)) return;

    sessionStorage.removeItem(INVENTORY_ACCESS_KEY);
  }, [location.pathname]);

  const closeMenu = () => setIsMenuOpen(false);
  const canSeeManagementLinks = !isRoleLoading && userRole === "admin";

  const handleInventoryAccess = (event) => {
    event.preventDefault();
    setInventoryPinError("");

    if (inventoryPin.trim() !== INVENTORY_PIN) {
      setInventoryPinError("Incorrect inventory PIN.");
      return;
    }

    grantInventoryAccess();
    setInventoryAccessGrantedAt(location.pathname);
    setIsInventoryPromptOpen(false);
    setInventoryPin("");
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      sessionStorage.removeItem(INVENTORY_ACCESS_KEY);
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
            {hasInventoryAccess ? (
              <>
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
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="inventory-access-trigger"
                  onClick={() => {
                    const shouldOpen = !isInventoryPromptVisible;
                    setIsInventoryPromptOpen(shouldOpen);
                    if (shouldOpen) {
                      setInventoryPromptOpenedAt(location.pathname);
                    }
                    setInventoryPinError("");
                  }}
                  aria-expanded={isInventoryPromptVisible}
                >
                  Inventory
                </button>
                {isInventoryPromptVisible && (
                  <form
                    className="inventory-access-form"
                    onSubmit={handleInventoryAccess}
                    autoComplete="off"
                  >
                    <label htmlFor="navbar-inventory-pin">Enter PIN</label>
                    <input
                      id="navbar-inventory-pin"
                      type="password"
                      inputMode="numeric"
                      autoComplete="off"
                      value={inventoryPin}
                      onChange={(event) => setInventoryPin(event.target.value)}
                      autoFocus
                      required
                    />
                    {inventoryPinError && (
                      <p className="inventory-access-error" role="alert">
                        {inventoryPinError}
                      </p>
                    )}
                    <div className="inventory-access-actions">
                      <button type="submit">Unlock</button>
                      <button
                        type="button"
                        onClick={() => setIsInventoryPromptOpen(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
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