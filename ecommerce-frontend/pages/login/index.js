import React, { useState } from "react";
import { useRouter } from "next/router";
import Link from 'next/link';
import {
  Container,
  Button,
  Col,
  Row,
  FormGroup,
  Label,
  Input,
  Form,
  Alert
} from "reactstrap";
import Head from 'next/head';
import logo from "public/images/e-commerce/logo.svg";
import eye from 'public/images/e-commerce/login/eye.png';
import eyeOff from 'public/images/e-commerce/login/eye-off.png';

import s from './Login.module.scss';
import { useAuth } from "../../hooks/useAuth";
import { getRedirectPathByRole } from "../../lib/roleRedirect";
import { useEffect } from "react";

const Login = () => {
  const router = useRouter();
  const { login, loading, error, currentUser } = useAuth();
  
  const [email, setEmail] = useState("admin@flatlogic.com");
  const [password, setPassword] = useState("password");
  const [viewPassword, setViewPassword] = useState(false);

  useEffect(() => {
    if (currentUser) {
      console.log('[DEBUG] currentUser immediately before redirect:', currentUser);
      console.log('[DEBUG] currentUser.role:', currentUser.role);
      const destination = getRedirectPathByRole(currentUser.role);
      console.log('[DEBUG] Result of getRedirectPathByRole(currentUser.role):', destination);
      console.log('[DEBUG] The exact router.push() destination:', destination);
      router.push(destination);
    }
  }, [currentUser, router]);

  const doLogin = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
    } catch (err) {
      // AuthContext handles the error state
    }
  };

  return (
    <>
      <Head>
        <title>Login | Ecommerce</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />

        <meta name="description" content={'Beautifully designed web application template built with React and Bootstrap to create modern apps and speed up development'}  />
        <meta name="keywords" content={"flatlogic, react templates"} />
        <meta name="author" content={"Flatlogic LLC."} />
        <meta charSet="utf-8" />

        <meta property="og:title" content={"Flatlogic - React, Vue, Angular and Bootstrap Templates and Admin Dashboard Themes"} />
        <meta property="og:type" content="website"/>
        <meta property="og:url" content={"https://flatlogic-ecommerce.herokuapp.com/"} />
        <meta property="og:image" content={"https://flatlogic-ecommerce-backend.herokuapp.com/images/blogs/content_image_six.jpg"} />
        <meta property="og:description" content={'Beautifully designed web application template built with React and Bootstrap to create modern apps and speed up development'} />
        <meta name="twitter:card" content="summary_large_image" />

        <meta property="fb:app_id" content={"712557339116053"} />

        <meta property="og:site_name" content={"Flatlogic"} />
        <meta name="twitter:site" content={"@flatlogic"} />
      </Head>
      <Row className={"no-gutters"} style={{ height: "100vh" }}>
        <Col
          xs={12}
          md={6}
          className={
            "d-flex flex-column justify-content-center align-items-center h-100"
          }
        >
          <Container>
            <Row className={"d-flex justify-content-center"}>
              <Col lg={8} xs={"auto"}>
                <Link href={"/"}>
                  <a><img src={logo} alt={"logo"} style={{ marginBottom: 120 }} /></a>
                </Link>
                <h5 className={"fw-bold mb-5"}>Login</h5>
                <Form className={"w-100"} onSubmit={doLogin}>
                  {error && (
                    <Alert className="alert-sm" color="danger">
                      {error}
                    </Alert>
                  )}
                  <FormGroup>
                    <Label for="exampleEmail" className="fw-bold">
                      Email
                    </Label>
                    <Input
                      type="email"
                      name="text"
                      id="exampleEmail"
                      className="w-100"
                      placeholder={"Email"}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </FormGroup>
                  <FormGroup className={s.formGroup}>
                    <Label for="exampleEmail" className="fw-bold">
                      Password
                    </Label>
                    <Input
                        type={viewPassword ? 'text' : 'password'}
                      name="text"
                      id="exampleEmail"
                      className="w-100"
                      placeholder={"Password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <img className={s.viewPassword} src={viewPassword ? eye : eyeOff} onClick={() => setViewPassword(!viewPassword)} />
                  </FormGroup>
                  <div
                    className={
                      "d-flex justify-content-between align-items-center mt-5"
                    }
                  >
                    <Link href={"/register"}>
                      <a className={"fw-bold text-primary"}>Create an account</a>
                    </Link>
                    <Button
                      color={"primary"}
                      className={`${s.button} fw-bold text-uppercase`}
                      disabled={loading}
                    >
                      {loading ? "Loading..." : "Login"}
                    </Button>
                  </div>
                </Form>
                <footer className={`d-flex justify-content-between ${s.footer}`}>
                  <Link href={"#"}>
                    <a className={"fw-bold text-dark"}>Terms & Conditions</a>
                  </Link>
                  <Link href={"#"}>
                    <a className={"fw-bold text-dark"}>Privacy Policy</a>
                  </Link>
                  <Link href={"/forgot"}>
                    <a className={"fw-bold text-dark"}>Forgot password</a>
                  </Link>
                </footer>
              </Col>
            </Row>
          </Container>
        </Col>
        <Col sm={6} className={`d-none d-md-inline-block h-100 ${s.backgroundImage}`} />
      </Row>
    </>
  );
};

export async function getServerSideProps(context) {
  return {
    props: {  },
  };
}

export default Login;
