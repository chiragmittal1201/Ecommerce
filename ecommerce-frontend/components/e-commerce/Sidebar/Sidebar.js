import React, { useRef, useEffect } from "react";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import { withRouter } from "next/router";
import Link from "next/link";
import s from "./Sidebar.module.scss";
import LinksGroup from "./LinksGroup";
import {
  closeSidebar,
  changeActiveSidebarItem,
} from "redux/actions/navigation";
import { useAuth } from "../../../hooks/useAuth";

const Sidebar = (props) => {
  const wrapperRef = useRef(null);
  const { logout, currentUser } = useAuth();

  const doLogout = (e) => {
    if (e) e.preventDefault();
    logout();
  };

  const handleClickOutside = (event) => {
    if (wrapperRef.current && !wrapperRef.current.contains(event.target) && props.sidebarOpened) {
      props.dispatch(closeSidebar());
      props.dispatch(changeActiveSidebarItem(null));
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [props.sidebarOpened]);

  return (
      <div ref={wrapperRef}
          className={`${
              !props.sidebarOpened && !props.sidebarStatic
                  ? s.sidebarClose
                  : ""
          } ${s.sidebarWrapper}`}
      >
        <nav className={s.root}>
          <header className={s.logo}>
          <span className={`${s.logoStyle} mx-1`}>
            Flatlogic<i>.</i>
          </span>
          </header>
          <ul className={s.nav}>
            <LinksGroup
                onActiveSidebarItemChange={activeItem => props.dispatch(changeActiveSidebarItem(activeItem))}
                activeItem={props.activeItem}
                header="Home"
                link="/"
                isHeader
            />
            <LinksGroup
                onActiveSidebarItemChange={(activeItem) =>
                    props.dispatch(changeActiveSidebarItem(activeItem))
                }
                activeItem={props.activeItem}
                header="Pages"
                link="/pages"
                index="pages"
                isHeader
                exact={false}
                childrenLinks={[
                  { header: 'About Us', link: '/about' },
                  { header: 'About Team', link: '/about-team' },
                  { header: 'Contact Us', link: '/contact' },
                  { header: 'FAQ', link: '/faq' },
                  { header: '404', link: '/error' },
                  { header: 'Wishlist', link: '/wishlist' },
                  { header: 'Login', link: '/login' },
                ]}
            />
            <LinksGroup
                onActiveSidebarItemChange={(activeItem) =>
                    props.dispatch(changeActiveSidebarItem(activeItem))
                }
                activeItem={props.activeItem}
                header="Shop"
                link="/shop"
                index="shop"
                isHeader
                exact={false}
                childrenLinks={[
                  { header: 'Shop', link: '/shop' },
                  { header: 'Categories', link: '/categories' },
                  { header: 'Account', link: '/account' },
                ]}
            />
            <LinksGroup
                onActiveSidebarItemChange={(activeItem) =>
                    props.dispatch(changeActiveSidebarItem(activeItem))
                }
                activeItem={props.activeItem}
                header="Blog"
                link="/blog"
                index="blog"
                isHeader
                exact={false}
                childrenLinks={[
                  { header: 'Blog', link: '/blog' },
                  { header: 'Article', link: '/blog/article' },
                ]}
            />
          </ul>
          <div className={s.accountBtn}>
            {currentUser ? (
              <a href="#" onClick={doLogout}>
                Logout
              </a>
            ) : (
              <Link href={"/account  "}>
                <a>My Account</a>
              </Link>
            )}
          </div>
        </nav>
      </div>
  );
};

Sidebar.propTypes = {
  sidebarOpened: PropTypes.bool,
  dispatch: PropTypes.func.isRequired,
  activeItem: PropTypes.string,
  location: PropTypes.shape({
    pathname: PropTypes.string,
  }),
};

Sidebar.defaultProps = {
  sidebarOpened: true,
  activeItem: "",
};

function mapStateToProps(store) {
  return {
    sidebarOpened: store.navigation.sidebarOpened,
    activeItem: store.navigation.activeItem,
  };
}

export default withRouter(connect(mapStateToProps)(Sidebar));
