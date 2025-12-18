import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Header.css';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 0);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const headerBg = scrolled ? "bg-black" : "bg-white";
  const textColor = scrolled ? "text-white" : "text-black";
  const borderColor = scrolled ? "border-white" : "border-black";
  const logoSrc = scrolled
    ? "/assets/blackbackgroundlogo_jldvyd.png"
    : "/assets/whitebackgroundlogo_uk6vip.png";

  return (
    <div className={`header-nav-bar ${headerBg}`}>
      <div className="header-left">
        <img
          className="header-left-logo"
          src={logoSrc}
          alt="Splash 'nDash Logo"
        />
        <h1
          className={`header-left-name ${textColor}`}
          style={{ fontFamily: "Dancing Script, cursive" }}
        >
          Splash 'nDash
        </h1>
      </div>

      <div className="header-mid">
        <Link
          to="/"
          className={`header-mid-nav-button ${textColor}`}
        >
          Home
        </Link>

        <Link
          to="/gear?category=mens"
          className={`header-mid-nav-button ${textColor}`}
        >
          Men's
        </Link>

        <Link
          to="/gear?category=womens"
          className={`header-mid-nav-button ${textColor}`}
        >
          Women's
        </Link>

        <Link
          to="/gear?category=gear"
          className={`header-mid-nav-button ${textColor}`}
        >
          Gear
        </Link>

        <Link
          to="/authors"
          className={`header-mid-nav-button ${textColor}`}
        >
          Authors
        </Link>

        <Link
          to="/faq"
          className={`header-mid-nav-button ${textColor}`}
        >
          FAQ
        </Link>

        <Link
          to="/search"
          className={`header-mid-nav-button ${textColor}`}
        >
          Search
        </Link>
      </div>

      <div className="header-right">
        <Link
          to="/cart"
          className={`header-left-basket-link ${scrolled ? 'text-blue-300' : 'text-blue-500'}`}
        >
          <img
            src="/assets/shopping_basket_uub0le.png"
            alt="Shopping Basket"
            className="header-left-basket-icon"
          />
          Basket
        </Link>
        {isAuthenticated ? (
          <>
            <Link
              to="/account"
              className={`header-account-icon ${textColor} hover:opacity-70`}
            >
              <img src="./assets/3276535.png"></img>
            </Link>
          </>
        ) : (
          <>
            <Link
              to="/signup"
              className={`header-sign-up ${textColor} hover:opacity-70`}
            >
              Sign Up
            </Link>
            <Link
              to="/login"
              className={`header-log-in ${textColor} hover:opacity-70`}
            >
              Login
            </Link>
          </>
        )}

      </div>
    </div>
  );
}